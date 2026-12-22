import { Op } from "sequelize";
import Setting from "../../models/Setting";
import { assertCanActivate } from "../AgentBuilderServices/activation";
import AIAgent from "../../models/AIAgent";
import Whatsapp from "../../models/Whatsapp";
import Queue from "../../models/Queue";
import User from "../../models/User";
import Flow from "../../models/Flow";
import FlowVersion from "../../models/FlowVersion";
import FollowUpRule from "../../models/FollowUpRule";
import FollowUpAction from "../../models/FollowUpAction";
import CrmWatchRun from "../../models/CrmWatchRun";
import AgentApproval from "../../models/AgentApproval";
import AppointmentType from "../../models/AppointmentType";
import AppointmentResource from "../../models/AppointmentResource";
import AppError from "../../errors/AppError";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import { isRetiredModel } from "../AIAgentServices/ClaudeModels";

/**
 * Central da IA (18/12/2026, validado com o Ryan): um lugar só para ligar e
 * desligar a IA e ver o que está funcionando.
 *
 *  - chave geral (empresa toda): desligada, nenhuma IA age;
 *  - chaves por função: atendimento, ações no sistema, follow-up, IA nos fluxos
 *    e CRM no atendimento humano (22/12/2026: só nas filas marcadas);
 *  - desligar o atendimento: a IA para de responder e as conversas ficam
 *    aguardando um atendente (nada é movido);
 *  - religar a geral devolve cada função ao estado em que estava.
 * Padrão: tudo ligado (o deploy não muda o comportamento atual).
 */

export const AI_FEATURES = [
  "attendance",
  "systemActions",
  "followUp",
  "flows",
  "humanCrm"
] as const;
export type AiFeature = (typeof AI_FEATURES)[number];

export interface AiControlChange {
  at: string;
  userId: number | null;
  userName: string;
  target: "master" | AiFeature;
  enabled: boolean;
}

/** Filas em que a IA lê o atendimento humano, desde quando, e agente padrão. */
export interface AiWatchConfig {
  queues: { id: number; since: string }[];
  agentId: number | null;
}

export interface AiControlState {
  master: boolean;
  features: Record<AiFeature, boolean>;
  updatedAt: string | null;
  updatedBy: { id: number; name: string } | null;
  history: AiControlChange[];
  watch: AiWatchConfig;
}

const KEY = "aiControl";
const CACHE_MS = 10 * 1000;
const HISTORY_MAX = 20;
const cache = new Map<number, { at: number; state: AiControlState }>();

const defaults = (): AiControlState => ({
  master: true,
  features: {
    attendance: true,
    systemActions: true,
    followUp: true,
    flows: true,
    humanCrm: true
  },
  updatedAt: null,
  updatedBy: null,
  history: [],
  watch: { queues: [], agentId: null }
});

const parse = (raw: any): AiControlState => {
  const base = defaults();
  if (!raw) return base;
  let v: any = raw;
  try {
    v = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch (e) {
    return base;
  }
  const features = { ...base.features };
  AI_FEATURES.forEach(f => {
    if (typeof v?.features?.[f] === "boolean") features[f] = v.features[f];
  });
  return {
    master: typeof v?.master === "boolean" ? v.master : true,
    features,
    updatedAt: v?.updatedAt || null,
    updatedBy: v?.updatedBy || null,
    history: Array.isArray(v?.history) ? v.history.slice(0, HISTORY_MAX) : [],
    watch: {
      queues: (Array.isArray(v?.watch?.queues) ? v.watch.queues : []).filter(
        (q: any) => Number(q?.id) > 0 && q?.since
      ),
      agentId: Number(v?.watch?.agentId) || null
    }
  };
};

export async function getAiControl(
  companyId: number,
  fresh = false
): Promise<AiControlState> {
  const hit = cache.get(companyId);
  if (!fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.state;
  const setting = await Setting.findOne({ where: { companyId, key: KEY } });
  const state = parse(setting?.value);
  cache.set(companyId, { at: Date.now(), state });
  return state;
}

/** A função pode agir agora? (chave geral E a da função). Falha = ligado. */
export async function aiEnabled(
  companyId: number,
  feature: AiFeature
): Promise<boolean> {
  try {
    const s = await getAiControl(companyId);
    return s.master && s.features[feature] !== false;
  } catch (err: any) {
    logger.warn(
      `[Central da IA] não li as chaves (${err?.message}); seguindo ligado.`
    );
    return true;
  }
}

const WATCH_SWITCHES = ["master", "systemActions", "humanCrm"];

/** Filas/agente do acompanhamento: valida e guarda desde quando cada fila vale. */
async function nextWatch(
  companyId: number,
  current: AiControlState,
  patch: { queueIds?: any; agentId?: any } | undefined,
  at: string
): Promise<AiWatchConfig> {
  const watch: AiWatchConfig = {
    queues: [...current.watch.queues],
    agentId: current.watch.agentId
  };
  if (Array.isArray(patch?.queueIds)) {
    const rows = await Queue.findAll({
      where: { companyId, id: patch.queueIds.map(Number).filter(Boolean) },
      attributes: ["id"],
      order: [["id", "ASC"]]
    });
    watch.queues = rows.map(
      q => current.watch.queues.find(w => w.id === q.id) || { id: q.id, since: at }
    );
  }
  if (patch?.agentId !== undefined) {
    const id = Number(patch.agentId) || null;
    if (id && !(await AIAgent.count({ where: { id, companyId } })))
      throw new AppError("ERR_AI_AGENT_NOT_FOUND", 404);
    watch.agentId = id;
  }
  return watch;
}

export async function setAiControl(
  companyId: number,
  user: { id: number; name: string } | null,
  patch: {
    master?: any;
    features?: Record<string, any>;
    watch?: { queueIds?: any; agentId?: any };
  }
): Promise<AiControlState> {
  const current = await getAiControl(companyId, true);
  const next: AiControlState = {
    ...current,
    features: { ...current.features }
  };
  const changes: AiControlChange[] = [];
  const at = new Date().toISOString();
  const by = { userId: user?.id || null, userName: user?.name || "Sistema" };
  if (typeof patch?.master === "boolean" && patch.master !== current.master) {
    next.master = patch.master;
    changes.push({ at, ...by, target: "master", enabled: patch.master });
  }
  AI_FEATURES.forEach(f => {
    const v = patch?.features?.[f];
    if (typeof v === "boolean" && v !== current.features[f]) {
      next.features[f] = v;
      changes.push({ at, ...by, target: f, enabled: v });
    }
  });
  const watch = await nextWatch(companyId, current, patch?.watch, at);
  // Ao religar, a IA acompanha dali em diante: não lê o que passou desligada.
  if (changes.some(c => c.enabled && WATCH_SWITCHES.includes(c.target)))
    watch.queues = watch.queues.map(q => ({ ...q, since: at }));
  const watchChanged = JSON.stringify(watch) !== JSON.stringify(current.watch);
  next.watch = watch;
  if (!changes.length && !watchChanged) return current;
  next.updatedAt = at;
  next.updatedBy = user ? { id: user.id, name: user.name } : null;
  next.history = [...changes, ...current.history].slice(
    0,
    HISTORY_MAX
  );
  const value = JSON.stringify(next);
  const [setting, created] = await Setting.findOrCreate({
    where: { companyId, key: KEY },
    defaults: { companyId, key: KEY, value } as any
  });
  if (!created) await setting.update({ value });
  cache.set(companyId, { at: Date.now(), state: next });
  changes.forEach(c =>
    logger.info(
      `[Central da IA] empresa ${companyId}: ${c.target} ${c.enabled ? "LIGADO" : "DESLIGADO"} por ${c.userName}`
    )
  );
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit(`company-${companyId}-aiControl`, {
        master: next.master,
        features: next.features
      });
  } catch (e) {
    // best-effort
  }
  return next;
}

/* ------------------------------------------------------------------ */
/* Diagnóstico                                                         */
/* ------------------------------------------------------------------ */

export type DiagLevel = "ok" | "info" | "warn" | "error";
export interface DiagItem {
  level: DiagLevel;
  code: string;
  params?: Record<string, any>;
  link?: string;
}
export interface FeatureDiag {
  key: AiFeature;
  enabled: boolean; // chave da função
  effective: boolean; // chave geral E da função
  status: "ok" | "warn" | "error" | "off";
  items: DiagItem[];
}

const statusOf = (
  effective: boolean,
  items: DiagItem[]
): FeatureDiag["status"] => {
  if (!effective) return "off";
  if (items.some(i => i.level === "error")) return "error";
  if (items.some(i => i.level === "warn")) return "warn";
  return "ok";
};

const names = (list: string[], max = 4) =>
  list.length > max
    ? `${list.slice(0, max).join(", ")} +${list.length - max}`
    : list.join(", ");

const hasTools = (a: AIAgent) =>
  Object.values(a.systemTools || {}).some(m => m && m !== "off");

async function noticeTemplateCheck(
  companyId: number
): Promise<DiagItem | null> {
  // eslint-disable-next-line global-require
  const {
    resolveNoticeConnection
  } = require("../TeamNotifyServices/TeamNotifyService");
  const conn: Whatsapp | null = await resolveNoticeConnection(companyId);
  if (!conn)
    return { level: "warn", code: "notice_no_official", link: "/connections" };
  const name = String(
    (await GetCompanySetting(companyId, "teamTplInternal", "")) ||
      "aviso_interno"
  ).trim();
  try {
    // eslint-disable-next-line global-require
    const Evo = require("../EvoHubServices/EvoHubProvider");
    const list: any[] = (await Evo.getTemplates(conn)) || [];
    const tpl = list.find(t => t.name === name);
    if (!tpl)
      return {
        level: "warn",
        code: "notice_tpl_missing",
        params: { name },
        link: "/wa-api"
      };
    if (String(tpl.status || "").toUpperCase() !== "APPROVED")
      return {
        level: "warn",
        code: "notice_tpl_pending",
        params: { name, status: tpl.status },
        link: "/wa-api"
      };
    return null;
  } catch (e) {
    return { level: "info", code: "notice_tpl_unknown", params: { name } };
  }
}

export async function aiDiagnostics(companyId: number) {
  const state = await getAiControl(companyId, true);
  const [agents, conns, queues, sellers, rules, flows, pending] =
    await Promise.all([
      AIAgent.findAll({
        where: { companyId },
        attributes: [
          "id",
          "name",
          "isActive",
          "apiKey",
          "systemTools",
          "model"
        ],
        order: [["name", "ASC"]]
      }),
      Whatsapp.findAll({
        where: { companyId },
        attributes: ["id", "name", "status", "channel", "defaultAiAgentId"]
      }),
      Queue.findAll({
        where: { companyId },
        attributes: ["id", "name", "aiAgentId"]
      }),
      User.findAll({
        where: { companyId, isSeller: true },
        attributes: ["id", "name", "whatsappNumber"]
      }),
      FollowUpRule.findAll({ where: { companyId } }),
      Flow.findAll({
        where: { companyId, isActive: true },
        attributes: ["id", "name"],
        include: [
          {
            model: FlowVersion,
            as: "publishedVersion",
            attributes: ["id", "graph"]
          }
        ]
      }),
      AgentApproval.count({ where: { companyId, status: "pending" } })
    ]);
  const agentById = new Map(agents.map(a => [a.id, a]));
  const agentProblem = (
    id: number | null | undefined
  ): "missing" | "inactive" | "nokey" | "retired" | null => {
    const a = id ? agentById.get(id) : null;
    if (!a) return "missing";
    if (!a.isActive) return "inactive";
    if (!a.apiKey) return "nokey";
    if (isRetiredModel(a.model)) return "retired";
    return null;
  };
  const eff = (f: AiFeature) => state.master && state.features[f];

  // ---------------- atendimento
  const att: DiagItem[] = [];
  const connsAi = conns.filter(c => c.defaultAiAgentId);
  const queuesAi = queues.filter(q => q.aiAgentId);
  if (!connsAi.length && !queuesAi.length) {
    att.push({
      level: "warn",
      code: "attendance_not_linked",
      link: "/connections"
    });
  }
  connsAi.forEach(c => {
    const p = agentProblem(c.defaultAiAgentId);
    const a = agentById.get(c.defaultAiAgentId);
    if (p)
      att.push({
        level: "error",
        code: `agent_${p}`,
        params: { where: c.name, agent: a?.name || `#${c.defaultAiAgentId}` },
        link: p === "missing" ? "/connections" : "/ai-agents"
      });
    if (c.status && c.status !== "CONNECTED")
      att.push({
        level: "warn",
        code: "conn_disconnected",
        params: { conn: c.name, status: c.status },
        link: "/connections"
      });
  });
  queuesAi.forEach(q => {
    const p = agentProblem(q.aiAgentId);
    const a = agentById.get(q.aiAgentId);
    if (p)
      att.push({
        level: "error",
        code: `agent_${p}`,
        params: { where: `${q.name}`, agent: a?.name || `#${q.aiAgentId}` },
        link: p === "missing" ? "/queues" : "/ai-agents"
      });
  });
  if (connsAi.length || queuesAi.length)
    att.push({
      level: "ok",
      code: "attendance_linked",
      params: {
        conns: names(connsAi.map(c => c.name)) || "-",
        queues: names(queuesAi.map(q => q.name)) || "-"
      }
    });

  // ---------------- ações no sistema
  const act: DiagItem[] = [];
  const withTools = agents.filter(a => a.isActive && hasTools(a));
  if (!withTools.length)
    act.push({ level: "warn", code: "actions_none", link: "/ai-agents" });
  else
    act.push({
      level: "ok",
      code: "actions_agents",
      params: { agents: names(withTools.map(a => a.name)) }
    });
  if (pending)
    act.push({
      level: "info",
      code: "actions_pending",
      params: { n: pending },
      link: "/ai-approvals"
    });
  const noPhone = sellers.filter(
    s => String(s.whatsappNumber || "").replace(/\D/g, "").length < 10
  );
  if (noPhone.length)
    act.push({
      level: "warn",
      code: "sellers_no_whatsapp",
      params: { n: noPhone.length, names: names(noPhone.map(s => s.name)) },
      link: "/users"
    });
  const notice = await noticeTemplateCheck(companyId);
  if (notice) act.push(notice);

  // Agendamentos (18/12/2026)
  const apptTypes = await AppointmentType.findAll({
    where: { companyId, isActive: true }
  });
  if (apptTypes.length) {
    const supportTypes = apptTypes.filter(t => t.key !== "service");
    if (supportTypes.length) {
      const support = await User.count({ where: { companyId, isSupport: true } });
      if (!support)
        act.push({ level: "warn", code: "appointments_no_support", link: "/users" });
    }
    if (apptTypes.some(t => t.key === "test_drive")) {
      const cars = await AppointmentResource.count({
        where: { companyId, isActive: true }
      });
      if (!cars) act.push({ level: "warn", code: "appointments_no_cars", link: "/agenda" });
    }
    const svc = apptTypes.find(t => t.key === "service");
    if (svc && !svc.config?.apiUrl)
      act.push({ level: "error", code: "appointments_service_api", link: "/agenda" });
    const noTpl = apptTypes.filter(t => !t.reminderTemplateName);
    if (noTpl.length)
      act.push({
        level: "info",
        code: "appointments_no_reminder_tpl",
        params: { types: names(noTpl.map(t => t.name)) },
        link: "/agenda"
      });
  }

  // ---------------- follow-up
  const fu: DiagItem[] = [];
  const active = rules.filter(r => r.isActive && r.trigger !== "agent_task");
  const taskRule = rules.find(r => r.trigger === "agent_task");
  if (!active.length)
    fu.push({ level: "warn", code: "followup_none_active", link: "/followup" });
  active.forEach(r => {
    const p = agentProblem(r.agentId);
    if (p)
      fu.push({
        level: "error",
        code: `agent_${p}`,
        params: {
          where: r.name,
          agent: agentById.get(r.agentId)?.name || `#${r.agentId}`
        },
        link: "/followup"
      });
    if (!r.templateName)
      fu.push({
        level: "warn",
        code: "rule_no_template",
        params: { rule: r.name },
        link: "/followup"
      });
  });
  if (!taskRule || !taskRule.isActive)
    fu.push({ level: "info", code: "followup_tasks_off", link: "/followup" });
  else if (agentProblem(taskRule.agentId))
    fu.push({
      level: "error",
      code: `agent_${agentProblem(taskRule.agentId)}`,
      params: {
        where: taskRule.name,
        agent: agentById.get(taskRule.agentId)?.name || "-"
      },
      link: "/followup"
    });
  if (active.length)
    fu.push({
      level: "ok",
      code: "followup_active",
      params: { n: active.length, rules: names(active.map(r => r.name)) }
    });
  // eslint-disable-next-line global-require
  const { startOfTodayBrt } = require("../FollowUpServices/FollowUpService");
  const sentToday = await FollowUpAction.count({
    where: {
      companyId,
      status: "done",
      createdAt: { [Op.gte]: startOfTodayBrt() }
    }
  });
  if (sentToday)
    fu.push({
      level: "info",
      code: "followup_today",
      params: { n: sentToday },
      link: "/followup"
    });

  // ---------------- IA nos fluxos
  const fl: DiagItem[] = [];
  const aiFlows: { name: string; agentIds: number[] }[] = [];
  flows.forEach(f => {
    const nodes: any[] = (f.publishedVersion?.graph as any)?.nodes || [];
    const aiNodes = nodes.filter(n => String(n?.type || "").startsWith("ai_"));
    if (aiNodes.length)
      aiFlows.push({
        name: f.name,
        agentIds: aiNodes.map(n => Number(n?.data?.agentId) || 0)
      });
  });
  if (!aiFlows.length)
    fl.push({ level: "info", code: "flows_no_ai", link: "/flows" });
  aiFlows.forEach(f => {
    Array.from(new Set(f.agentIds)).forEach(id => {
      const p = agentProblem(id);
      if (p)
        fl.push({
          level: "error",
          code: `agent_${p}`,
          params: {
            where: f.name,
            agent: agentById.get(id)?.name || (id ? `#${id}` : "-")
          },
          link: "/flows"
        });
    });
  });
  if (aiFlows.length)
    fl.push({
      level: "ok",
      code: "flows_ai",
      params: { n: aiFlows.length, flows: names(aiFlows.map(f => f.name)) }
    });

  // ---------------- CRM no atendimento humano (22/12/2026)
  const hc: DiagItem[] = [];
  // eslint-disable-next-line global-require
  const { canWatch } = require("../CrmWatchServices/CrmWatchService");
  const watched = queues.filter(q => state.watch.queues.some(w => w.id === q.id));
  const usable = (id: number | null | undefined) =>
    canWatch(id ? agentById.get(id) : null);
  if (!watched.length) hc.push({ level: "warn", code: "watch_no_queue" });
  else {
    if (!eff("systemActions"))
      hc.push({ level: "error", code: "watch_actions_off" });
    if (!usable(state.watch.agentId)) {
      if (state.watch.agentId)
        hc.push({
          level: "error",
          code: "watch_agent_unusable",
          params: {
            agent:
              agentById.get(state.watch.agentId)?.name ||
              `#${state.watch.agentId}`
          },
          link: "/ai-agents"
        });
      // sem agente na fila: depende da conexão ou do padrão
      const uncovered = watched.filter(q => !usable(q.aiAgentId));
      const connsOk = conns.filter(c => usable(c.defaultAiAgentId));
      if (uncovered.length && connsOk.length < conns.length)
        hc.push({
          level: connsOk.length ? "warn" : "error",
          code: connsOk.length ? "watch_agent_partial" : "watch_no_agent",
          params: { queues: names(uncovered.map(q => q.name)) }
        });
    }
    hc.push({
      level: "ok",
      code: "watch_queues",
      params: { queues: names(watched.map(q => q.name)) }
    });
    const reads = await CrmWatchRun.findAll({
      where: { companyId, createdAt: { [Op.gte]: startOfTodayBrt() } },
      attributes: ["status"]
    });
    if (reads.length)
      hc.push({
        level: "info",
        code: "watch_today",
        params: {
          n: reads.length,
          done: reads.filter(r => r.status === "done").length
        }
      });
    const failed = reads.filter(r => r.status === "failed").length;
    if (failed)
      hc.push({ level: "warn", code: "watch_failed", params: { n: failed } });
  }

  const build = (key: AiFeature, items: DiagItem[]): FeatureDiag => ({
    key,
    enabled: state.features[key],
    effective: eff(key),
    status: statusOf(eff(key), items),
    items
  });

  return {
    state,
    features: [
      build("attendance", att),
      build("systemActions", act),
      build("followUp", fu),
      build("flows", fl),
      build("humanCrm", hc)
    ],
    queues: queues.map(q => ({ id: q.id, name: q.name })),
    agents: agents.map(a => ({
      id: a.id,
      name: a.name,
      isActive: a.isActive,
      hasKey: !!a.apiKey,
      model: a.model,
      modelRetired: isRetiredModel(a.model),
      actions: Object.values(a.systemTools || {}).filter(m => m && m !== "off")
        .length,
      usedIn: [
        ...conns.filter(c => c.defaultAiAgentId === a.id).map(c => c.name),
        ...queues.filter(q => q.aiAgentId === a.id).map(q => q.name),
        ...rules.filter(r => r.agentId === a.id && r.isActive).map(r => r.name),
        ...(state.watch.agentId === a.id && watched.length
          ? ["CRM no atendimento"]
          : [])
      ]
    }))
  };
}

export async function setAgentActive(
  companyId: number,
  agentId: number,
  isActive: boolean
) {
  const agent = await AIAgent.findOne({ where: { id: agentId, companyId } });
  if (!agent) throw new AppError("ERR_AI_AGENT_NOT_FOUND", 404);
  // Agente novo só liga depois de publicado (trava da time-line).
  if (isActive) assertCanActivate(agent);
  await agent.update({ isActive: !!isActive });
  logger.info(
    `[Central da IA] agente ${agent.id} (${agent.name}) ${isActive ? "ativado" : "desativado"}`
  );
  return { id: agent.id, isActive: agent.isActive };
}
