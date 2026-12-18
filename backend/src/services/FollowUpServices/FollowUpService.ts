import { Op, QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import AIAgent from "../../models/AIAgent";
import Contact from "../../models/Contact";
import CrmDeal from "../../models/CrmDeal";
import CrmPipeline from "../../models/CrmPipeline";
import CrmStage from "../../models/CrmStage";
import CrmTask from "../../models/CrmTask";
import FollowUpAction from "../../models/FollowUpAction";
import FollowUpRule from "../../models/FollowUpRule";
import Queue from "../../models/Queue";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import { FlowSendWindow } from "../../models/Flow";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import {
  DEFAULT_SEND_WINDOW,
  nextAllowedTime
} from "../FlowServices/flowRuntime";
import { getOwner } from "../WalletServices/WalletService";
import {
  FollowUpTrigger,
  ProactiveResult,
  TRIGGER_LABEL,
  runProactiveTurn
} from "../AIAgentServices/ProactiveAgentService";
import { aiEnabled } from "../AIControlServices/AiControlService";

/**
 * Follow-up autônomo da IA (SDR) — 18/12/2026, validado com o Ryan.
 *
 * Gatilhos:
 *  - new_lead   : lead novo sem resposta (conversa aguardando sem nenhuma
 *                 resposta nossa, ou negócio novo sem nenhum contato nosso);
 *  - stale_deal : negócio aberto parado na etapa, sem conversa no período;
 *  - no_reply   : cliente parou de responder (a última mensagem é nossa);
 *  - agent_task : tarefas que a própria IA agendou (ex.: "me chama amanhã").
 *
 * Limites (conservador, ajustáveis por regra): janela seg–sex 8–18 e sáb 8–12,
 * no máximo 3 tentativas sem resposta, 2 dias entre contatos, 200 por dia.
 * Para quando o cliente responde (a contagem recomeça) ou pede SAIR.
 */

export const TRIGGERS: FollowUpTrigger[] = [
  "new_lead",
  "stale_deal",
  "no_reply",
  "agent_task"
];

const NEW_LEAD_MAX_AGE_MIN = 3 * 24 * 60; // procura leads até 3 dias depois do prazo
const NO_REPLY_MAX_AGE_MIN = 7 * 24 * 60; // e conversas paradas até 7 dias depois
const STALE_MAX_AGE_MIN = 60 * 24 * 60; // negócios parados até 60 dias depois
const BATCH_PER_RULE = Number(process.env.FOLLOWUP_BATCH || 10);

const DEFAULTS = {
  delayMinutes: 1440,
  maxAttempts: 3,
  minIntervalHours: 48,
  dailyLimit: 200
};

const DEFAULT_DELAY: Record<string, number> = {
  new_lead: 30,
  stale_deal: 3 * 24 * 60,
  no_reply: 24 * 60,
  agent_task: 0
};

const clean = (v: any, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);

const intIn = (v: any, min: number, max: number, def: number) => {
  const n = Math.floor(Number(v));
  if (v === undefined || v === null || v === "" || Number.isNaN(n)) return def;
  return Math.max(min, Math.min(max, n));
};

const ids = (v: any): number[] =>
  Array.isArray(v)
    ? Array.from(
        new Set(v.map((x: any) => Number(x)).filter((n: number) => n > 0))
      )
    : [];

export const sanitizeWindow = (w: any): FlowSendWindow => {
  if (!w || typeof w !== "object") return DEFAULT_SEND_WINDOW;
  const days: Record<string, [number, number] | null> = {};
  for (let d = 0; d < 7; d += 1) {
    const r = w.days?.[String(d)];
    if (Array.isArray(r)) {
      const start = Math.max(0, Math.min(23, Math.floor(Number(r[0]))));
      const end = Math.max(1, Math.min(24, Math.floor(Number(r[1]))));
      days[String(d)] = end > start ? [start, end] : null;
    } else {
      days[String(d)] = null;
    }
  }
  return { enabled: w.enabled !== false, days };
};

const emit = (companyId: number, action: string, data: any) => {
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit(`company-${companyId}-followUp`, { action, data });
  } catch (e) {
    // best-effort
  }
};

/* ------------------------------------------------------------------ */
/* Regras                                                              */
/* ------------------------------------------------------------------ */

const RULE_INCLUDE = [
  { model: AIAgent, attributes: ["id", "name", "isActive"] },
  { model: Whatsapp, attributes: ["id", "name", "channel"] },
  { model: CrmPipeline, attributes: ["id", "name"] }
];

/** Início do dia de hoje no horário de Brasília (UTC-3). */
export function startOfTodayBrt(now = new Date()): Date {
  const local = new Date(now.getTime() - 3 * 3600e3);
  const d = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate()
  );
  return new Date(d + 3 * 3600e3);
}

async function sentToday(ruleIds: number[]): Promise<Record<number, number>> {
  if (!ruleIds.length) return {};
  const rows: any[] = await FollowUpAction.findAll({
    where: {
      ruleId: { [Op.in]: ruleIds },
      status: "done",
      createdAt: { [Op.gte]: startOfTodayBrt() }
    },
    attributes: ["ruleId", [sequelize.fn("COUNT", sequelize.col("id")), "n"]],
    group: ["ruleId"],
    raw: true
  });
  const out: Record<number, number> = {};
  rows.forEach(r => {
    out[r.ruleId] = Number(r.n);
  });
  return out;
}

const serializeRule = (r: FollowUpRule, today = 0) => ({
  id: r.id,
  name: r.name,
  trigger: r.trigger,
  agentId: r.agentId,
  agent: r.agent
    ? { id: r.agent.id, name: r.agent.name, isActive: r.agent.isActive }
    : null,
  whatsappId: r.whatsappId,
  whatsapp: r.whatsapp
    ? { id: r.whatsapp.id, name: r.whatsapp.name, channel: r.whatsapp.channel }
    : null,
  pipelineId: r.pipelineId,
  pipeline: r.pipeline ? { id: r.pipeline.id, name: r.pipeline.name } : null,
  stageIds: r.stageIds || [],
  queueIds: r.queueIds || [],
  delayMinutes: r.delayMinutes,
  goal: r.goal || "",
  templateName: r.templateName || "",
  templateLanguage: r.templateLanguage || "pt_BR",
  templateParams: r.templateParams || [],
  maxAttempts: r.maxAttempts,
  minIntervalHours: r.minIntervalHours,
  dailyLimit: r.dailyLimit,
  sendWindow: r.sendWindow || DEFAULT_SEND_WINDOW,
  notifyOwner: r.notifyOwner,
  isActive: r.isActive,
  lastRunAt: r.lastRunAt,
  sentToday: today,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt
});

export async function listRules(companyId: number) {
  const rules = await FollowUpRule.findAll({
    where: { companyId },
    include: RULE_INCLUDE as any,
    order: [["id", "ASC"]]
  });
  const today = await sentToday(rules.map(r => r.id));
  return rules.map(r => serializeRule(r, today[r.id] || 0));
}

async function loadRule(companyId: number, id: number) {
  const rule = await FollowUpRule.findOne({
    where: { id, companyId },
    include: RULE_INCLUDE as any
  });
  if (!rule) throw new AppError("ERR_FOLLOWUP_RULE_NOT_FOUND", 404);
  return rule;
}

async function cleanRule(
  companyId: number,
  data: any,
  current?: FollowUpRule
): Promise<any> {
  const has = (k: string) => data[k] !== undefined;
  const out: any = {};
  const trigger = has("trigger") ? String(data.trigger) : current?.trigger;
  if (!trigger || !TRIGGERS.includes(trigger as FollowUpTrigger))
    throw new AppError("ERR_FOLLOWUP_TRIGGER_INVALID", 400);
  out.trigger = trigger;

  if (has("name") || !current) {
    out.name = clean(data.name, 120);
    if (!out.name) throw new AppError("ERR_FOLLOWUP_NAME_REQUIRED", 400);
  }

  if (has("agentId") || !current) {
    const agentId = Number(data.agentId) || null;
    if (!agentId) throw new AppError("ERR_FOLLOWUP_AGENT_REQUIRED", 400);
    const agent = await AIAgent.findOne({
      where: { id: agentId, companyId },
      attributes: ["id"]
    });
    if (!agent) throw new AppError("ERR_FOLLOWUP_AGENT_REQUIRED", 400);
    out.agentId = agentId;
  }

  if (has("whatsappId")) {
    const wid = Number(data.whatsappId) || null;
    if (wid) {
      const w = await Whatsapp.findOne({
        where: { id: wid, companyId },
        attributes: ["id"]
      });
      if (!w) throw new AppError("ERR_FOLLOWUP_CONNECTION_INVALID", 400);
    }
    out.whatsappId = wid;
  }

  if (has("pipelineId") || has("stageIds")) {
    const pid = has("pipelineId")
      ? Number(data.pipelineId) || null
      : current?.pipelineId || null;
    let stageIds = has("stageIds")
      ? ids(data.stageIds)
      : current?.stageIds || [];
    if (pid) {
      const p = await CrmPipeline.findOne({
        where: { id: pid, companyId },
        include: [{ model: CrmStage, attributes: ["id"] }]
      });
      if (!p) throw new AppError("ERR_CRM_PIPELINE_NOT_FOUND", 404);
      const valid = new Set((p.stages || []).map(s => s.id));
      stageIds = stageIds.filter(s => valid.has(s));
    } else {
      stageIds = [];
    }
    out.pipelineId = pid;
    out.stageIds = stageIds;
  }
  const pipelineId =
    out.pipelineId !== undefined ? out.pipelineId : current?.pipelineId;
  if (trigger === "stale_deal" && !pipelineId)
    throw new AppError("ERR_FOLLOWUP_PIPELINE_REQUIRED", 400);

  if (has("queueIds")) {
    const q = ids(data.queueIds);
    const found = q.length
      ? await Queue.findAll({
          where: { id: { [Op.in]: q }, companyId },
          attributes: ["id"]
        })
      : [];
    out.queueIds = found.map(f => f.id);
  }

  if (has("delayMinutes") || !current)
    out.delayMinutes = intIn(
      data.delayMinutes,
      trigger === "agent_task" ? 0 : 5,
      90 * 24 * 60,
      DEFAULT_DELAY[trigger] ?? DEFAULTS.delayMinutes
    );
  if (has("goal")) out.goal = clean(data.goal, 2000) || null;
  if (has("templateName"))
    out.templateName = clean(data.templateName, 120) || null;
  if (has("templateLanguage"))
    out.templateLanguage = clean(data.templateLanguage, 20) || "pt_BR";
  if (has("templateParams"))
    out.templateParams = (
      Array.isArray(data.templateParams) ? data.templateParams : []
    )
      .slice(0, 10)
      .map((p: any) => clean(p, 200));
  if (has("maxAttempts") || !current)
    out.maxAttempts = intIn(data.maxAttempts, 1, 10, DEFAULTS.maxAttempts);
  if (has("minIntervalHours") || !current)
    out.minIntervalHours = intIn(
      data.minIntervalHours,
      1,
      720,
      DEFAULTS.minIntervalHours
    );
  if (has("dailyLimit") || !current)
    out.dailyLimit = intIn(data.dailyLimit, 1, 2000, DEFAULTS.dailyLimit);
  if (has("sendWindow") || !current)
    out.sendWindow = sanitizeWindow(data.sendWindow);
  if (has("notifyOwner")) out.notifyOwner = !!data.notifyOwner;
  if (has("isActive")) out.isActive = !!data.isActive;

  // Só uma regra de "tarefas da IA" por empresa (ela vale para todas as tarefas).
  if (
    trigger === "agent_task" &&
    (!current || current.trigger !== "agent_task")
  ) {
    const other = await FollowUpRule.findOne({
      where: { companyId, trigger: "agent_task" },
      attributes: ["id"]
    });
    if (other) throw new AppError("ERR_FOLLOWUP_TASK_RULE_EXISTS", 400);
  }
  return out;
}

export async function createRule(companyId: number, data: any) {
  const values = await cleanRule(companyId, data || {});
  const rule = await FollowUpRule.create({
    companyId,
    notifyOwner: true,
    isActive: false,
    ...values
  } as any);
  const out = serializeRule(await loadRule(companyId, rule.id));
  emit(companyId, "rule", out);
  return out;
}

export async function updateRule(companyId: number, id: number, data: any) {
  const rule = await loadRule(companyId, id);
  const values = await cleanRule(companyId, data || {}, rule);
  await rule.update(values);
  const today = await sentToday([id]);
  const out = serializeRule(await loadRule(companyId, id), today[id] || 0);
  emit(companyId, "rule", out);
  return out;
}

export async function deleteRule(companyId: number, id: number) {
  const rule = await loadRule(companyId, id);
  await rule.destroy();
  emit(companyId, "ruleDelete", { id });
}

/** Opções para a tela: agentes, conexões, funis/etapas, filas. */
export async function ruleOptions(companyId: number) {
  const [agents, connections, pipelines, queues] = await Promise.all([
    AIAgent.findAll({
      where: { companyId },
      attributes: ["id", "name", "isActive"],
      order: [["name", "ASC"]]
    }),
    Whatsapp.findAll({
      where: { companyId },
      attributes: ["id", "name", "channel", "status"],
      order: [["name", "ASC"]]
    }),
    CrmPipeline.findAll({
      where: { companyId },
      include: [
        { model: CrmStage, attributes: ["id", "name", "position", "kind"] }
      ],
      order: [["position", "ASC"]]
    }),
    Queue.findAll({
      where: { companyId },
      attributes: ["id", "name"],
      order: [["name", "ASC"]]
    })
  ]);
  return {
    agents: agents.map(a => ({ id: a.id, name: a.name, isActive: a.isActive })),
    connections: connections.map(c => ({
      id: c.id,
      name: c.name,
      channel: c.channel,
      status: c.status
    })),
    pipelines: pipelines.map(p => ({
      id: p.id,
      name: p.name,
      stages: (p.stages || [])
        .filter(s => s.kind !== "won" && s.kind !== "lost")
        .sort((a, b) => a.position - b.position)
        .map(s => ({ id: s.id, name: s.name }))
    })),
    queues: queues.map(q => ({ id: q.id, name: q.name }))
  };
}

/* ------------------------------------------------------------------ */
/* Candidatos                                                          */
/* ------------------------------------------------------------------ */

export interface Candidate {
  contactId: number;
  ticketId: number | null;
  dealId: number | null;
  whatsappId: number | null;
  since: Date | null; // desde quando está parado/sem resposta
  attempts: number; // follow-ups enviados desde a última fala do cliente
}

const minutesAgo = (now: Date, m: number) => new Date(now.getTime() - m * 60e3);

/**
 * Procura os clientes que se encaixam na regra AGORA, já aplicando as travas:
 * cliente pausado/robô desligado, fluxo rodando, intervalo mínimo, tentativas.
 */
export async function findCandidates(
  rule: FollowUpRule,
  limit: number,
  now = new Date()
): Promise<Candidate[]> {
  if (rule.trigger === "agent_task" || limit <= 0) return [];
  const delay = Number(rule.delayMinutes) || 0;
  const cutoff = minutesAgo(now, delay);
  const interval = new Date(
    now.getTime() - (Number(rule.minIntervalHours) || 48) * 3600e3
  );
  const repl: any = {
    companyId: rule.companyId,
    ruleId: rule.id,
    cutoff,
    interval,
    maxAttempts: Number(rule.maxAttempts) || 3,
    limit
  };
  const where: string[] = [];
  const queueIds = (rule.queueIds || []).filter(Boolean);
  const stageIds = (rule.stageIds || []).filter(Boolean);

  let base = "";
  if (rule.trigger === "new_lead") {
    repl.oldest = minutesAgo(now, delay + NEW_LEAD_MAX_AGE_MIN);
    const tFilters: string[] = [];
    if (rule.whatsappId) {
      tFilters.push(`t."whatsappId" = :whatsappId`);
      repl.whatsappId = rule.whatsappId;
    }
    if (queueIds.length) {
      tFilters.push(`t."queueId" IN (:queueIds)`);
      repl.queueIds = queueIds;
    }
    const dFilters: string[] = [];
    if (rule.pipelineId) {
      dFilters.push(`d."pipelineId" = :pipelineId`);
      repl.pipelineId = rule.pipelineId;
    }
    if (stageIds.length) {
      dFilters.push(`d."stageId" IN (:stageIds)`);
      repl.stageIds = stageIds;
    }
    const tickets = `
      SELECT t."contactId", t.id AS "ticketId", NULL::int AS "dealId", t."whatsappId",
             fi.first_in AS since
      FROM "Tickets" t
      JOIN LATERAL (
        SELECT MIN(m."createdAt") AS first_in FROM "Messages" m
        WHERE m."ticketId" = t.id AND m."fromMe" = false
      ) fi ON true
      WHERE t."companyId" = :companyId AND t.status = 'pending' AND t."isGroup" = false
        AND fi.first_in IS NOT NULL AND fi.first_in <= :cutoff AND fi.first_in >= :oldest
        AND NOT EXISTS (SELECT 1 FROM "Messages" m WHERE m."ticketId" = t.id AND m."fromMe" = true)
        ${tFilters.map(f => `AND ${f}`).join(" ")}`;
    // Negócios novos sem nenhum contato nosso (ex.: lead de formulário).
    const deals = queueIds.length
      ? ""
      : `
      UNION ALL
      SELECT d."contactId", d."ticketId", d.id AS "dealId", NULL::int AS "whatsappId",
             d."createdAt" AS since
      FROM "CrmDeals" d
      WHERE d."companyId" = :companyId AND d.status = 'open'
        AND d."createdAt" <= :cutoff AND d."createdAt" >= :oldest
        AND NOT EXISTS (
          SELECT 1 FROM "Messages" m JOIN "Tickets" t2 ON t2.id = m."ticketId"
          WHERE t2."contactId" = d."contactId" AND m."fromMe" = true AND m."createdAt" >= d."createdAt"
        )
        ${dFilters.map(f => `AND ${f}`).join(" ")}`;
    base = `${tickets} ${deals}`;
  } else if (rule.trigger === "stale_deal") {
    repl.oldest = minutesAgo(now, delay + STALE_MAX_AGE_MIN);
    repl.pipelineId = rule.pipelineId;
    const dFilters: string[] = [`d."pipelineId" = :pipelineId`];
    if (stageIds.length) {
      dFilters.push(`d."stageId" IN (:stageIds)`);
      repl.stageIds = stageIds;
    }
    base = `
      SELECT d."contactId", d."ticketId", d.id AS "dealId", NULL::int AS "whatsappId",
             GREATEST(d."updatedAt", COALESCE(d."stageEnteredAt", d."createdAt")) AS since
      FROM "CrmDeals" d
      WHERE d."companyId" = :companyId AND d.status = 'open'
        AND d."updatedAt" <= :cutoff AND COALESCE(d."stageEnteredAt", d."createdAt") <= :cutoff
        AND d."updatedAt" >= :oldest
        AND NOT EXISTS (
          SELECT 1 FROM "Messages" m JOIN "Tickets" t2 ON t2.id = m."ticketId"
          WHERE t2."contactId" = d."contactId" AND m."createdAt" > :cutoff
        )
        ${dFilters.map(f => `AND ${f}`).join(" ")}`;
  } else {
    // no_reply
    repl.oldest = minutesAgo(now, delay + NO_REPLY_MAX_AGE_MIN);
    const tFilters: string[] = [];
    if (rule.whatsappId) {
      tFilters.push(`t."whatsappId" = :whatsappId`);
      repl.whatsappId = rule.whatsappId;
    }
    if (queueIds.length) {
      tFilters.push(`t."queueId" IN (:queueIds)`);
      repl.queueIds = queueIds;
    }
    const dealCond = rule.pipelineId
      ? `d2."pipelineId" = :pipelineId${stageIds.length ? ` AND d2."stageId" IN (:stageIds)` : ""}`
      : "true";
    if (rule.pipelineId) repl.pipelineId = rule.pipelineId;
    if (stageIds.length) repl.stageIds = stageIds;
    const needDeal = !!rule.pipelineId;
    base = `
      SELECT t."contactId", t.id AS "ticketId",
             (SELECT d2.id FROM "CrmDeals" d2 WHERE d2."contactId" = t."contactId"
                AND d2.status = 'open' AND ${dealCond}
                ORDER BY d2."updatedAt" DESC LIMIT 1) AS "dealId",
             t."whatsappId", lm."createdAt" AS since
      FROM "Tickets" t
      JOIN LATERAL (
        SELECT m."fromMe", m."createdAt" FROM "Messages" m
        WHERE m."ticketId" = t.id ORDER BY m."createdAt" DESC, m.id DESC LIMIT 1
      ) lm ON true
      WHERE t."companyId" = :companyId AND t."isGroup" = false
        AND lm."fromMe" = true AND lm."createdAt" <= :cutoff AND lm."createdAt" >= :oldest
        AND EXISTS (SELECT 1 FROM "Messages" m WHERE m."ticketId" = t.id AND m."fromMe" = false)
        AND NOT EXISTS (
          SELECT 1 FROM "Messages" m2 WHERE m2."contactId" = t."contactId"
            AND m2."fromMe" = false AND m2."createdAt" > lm."createdAt"
        )
        AND (
          ${needDeal ? "false" : `t.status IN ('open', 'pending')`}
          OR EXISTS (SELECT 1 FROM "CrmDeals" d2 WHERE d2."contactId" = t."contactId"
                       AND d2.status = 'open' AND ${dealCond})
        )
        ${tFilters.map(f => `AND ${f}`).join(" ")}`;
  }

  // Travas comuns (cliente, fluxo ativo, intervalo, tentativas).
  where.push(`c."companyId" = :companyId`);
  where.push(`c."isGroup" = false`);
  where.push(`COALESCE(c."followUpPaused", false) = false`);
  where.push(`COALESCE(c."disableBot", false) = false`);
  where.push(
    `NOT EXISTS (SELECT 1 FROM "FlowRuns" fr WHERE fr."contactId" = c.id AND fr.status IN ('running', 'waiting'))`
  );
  where.push(
    `NOT EXISTS (SELECT 1 FROM "FollowUpActions" fa WHERE fa."contactId" = c.id AND fa."ruleId" = :ruleId AND fa."createdAt" > :interval)`
  );
  where.push(
    `NOT EXISTS (SELECT 1 FROM "FollowUpActions" fa WHERE fa."contactId" = c.id AND fa.status = 'done' AND fa."createdAt" > :interval)`
  );
  const attempts = `(
    SELECT COUNT(*) FROM "FollowUpActions" fa
    WHERE fa."contactId" = c.id AND fa.status = 'done'
      AND fa."createdAt" > COALESCE((
        SELECT MAX(m."createdAt") FROM "Messages" m
        WHERE m."contactId" = c.id AND m."fromMe" = false
      ), to_timestamp(0))
  )`;
  where.push(`${attempts} < :maxAttempts`);

  const sql = `
    SELECT * FROM (
      SELECT DISTINCT ON (x."contactId") x."contactId", x."ticketId", x."dealId",
             x."whatsappId", x.since, ${attempts}::int AS attempts
      FROM (${base}) x
      JOIN "Contacts" c ON c.id = x."contactId"
      WHERE ${where.join(" AND ")}
      ORDER BY x."contactId", x.since ASC
    ) y
    ORDER BY y.since ASC
    LIMIT :limit`;
  const rows: any[] = await sequelize.query(sql, {
    replacements: repl,
    type: QueryTypes.SELECT
  });
  return rows.map(r => ({
    contactId: Number(r.contactId),
    ticketId: r.ticketId ? Number(r.ticketId) : null,
    dealId: r.dealId ? Number(r.dealId) : null,
    whatsappId: r.whatsappId ? Number(r.whatsappId) : null,
    since: r.since ? new Date(r.since) : null,
    attempts: Number(r.attempts) || 0
  }));
}

/** Prévia: quem receberia o follow-up desta regra agora (sem enviar nada). */
export async function previewRule(companyId: number, id: number) {
  const rule = await loadRule(companyId, id);
  const window = rule.sendWindow || DEFAULT_SEND_WINDOW;
  const now = new Date();
  const next = nextAllowedTime(now, window);
  if (rule.trigger === "agent_task") {
    const tasks = await CrmTask.findAll({
      where: {
        companyId,
        status: "open",
        assigneeAgentId: { [Op.ne]: null }
      },
      include: [{ model: Contact, attributes: ["id", "name", "number"] }],
      order: [["dueAt", "ASC"]],
      limit: 50
    });
    return {
      insideWindow: next.getTime() === now.getTime(),
      nextWindowAt: next,
      candidates: tasks.map(t => ({
        contact: t.contact
          ? { id: t.contact.id, name: t.contact.name, number: t.contact.number }
          : null,
        taskId: t.id,
        title: t.title,
        since: t.dueAt,
        attempts: 0
      }))
    };
  }
  const list = await findCandidates(rule, 50, now);
  const contacts = await Contact.findAll({
    where: { id: { [Op.in]: list.map(l => l.contactId) } },
    attributes: ["id", "name", "number"]
  });
  const deals = await CrmDeal.findAll({
    where: {
      id: { [Op.in]: list.map(l => l.dealId).filter(Boolean) as number[] }
    },
    attributes: ["id", "title"]
  });
  const cMap = new Map(contacts.map(c => [c.id, c]));
  const dMap = new Map(deals.map(d => [d.id, d]));
  return {
    insideWindow: next.getTime() === now.getTime(),
    nextWindowAt: next,
    candidates: list.map(l => {
      const c = cMap.get(l.contactId);
      const d = l.dealId ? dMap.get(l.dealId) : null;
      return {
        contact: c ? { id: c.id, name: c.name, number: c.number } : null,
        ticketId: l.ticketId,
        deal: d ? { id: d.id, title: d.title } : null,
        since: l.since,
        attempts: l.attempts
      };
    })
  };
}

/* ------------------------------------------------------------------ */
/* Execução                                                            */
/* ------------------------------------------------------------------ */

function reasonFor(rule: FollowUpRule, c: Candidate): string {
  const days = c.since
    ? Math.max(
        0,
        Math.round((Date.now() - new Date(c.since).getTime()) / 864e5)
      )
    : 0;
  const quando = days >= 1 ? `há ${days} dia(s)` : "há algumas horas";
  switch (rule.trigger) {
    case "new_lead":
      return c.ticketId && !c.dealId
        ? `o cliente escreveu ${quando} e ninguém respondeu ainda`
        : `lead novo cadastrado ${quando} e ninguém fez contato ainda`;
    case "stale_deal":
      return `o negócio está parado ${quando}, sem conversa no período`;
    case "no_reply":
      return `a última mensagem foi nossa, ${quando}, e o cliente não respondeu`;
    default:
      return TRIGGER_LABEL[rule.trigger] || rule.trigger;
  }
}

async function recordAction(
  companyId: number,
  data: {
    ruleId?: number | null;
    taskId?: number | null;
    agentId?: number | null;
    contactId: number;
    dealId?: number | null;
    trigger: string;
    result: ProactiveResult;
  }
) {
  const a = await FollowUpAction.create({
    companyId,
    ruleId: data.ruleId || null,
    taskId: data.taskId || null,
    agentId: data.agentId || null,
    contactId: data.contactId,
    dealId: data.dealId || null,
    ticketId: data.result.ticketId || null,
    trigger: data.trigger,
    status: data.result.status,
    kind: data.result.kind,
    summary: String(data.result.summary || "").slice(0, 1000),
    notifiedUserId: data.result.notifiedUserId || null
  } as any);
  emit(companyId, "action", { id: a.id, ruleId: a.ruleId, status: a.status });
  return a;
}

const templateOf = (rule: FollowUpRule) =>
  rule.templateName
    ? {
        name: rule.templateName,
        language: rule.templateLanguage || "pt_BR",
        params: rule.templateParams || []
      }
    : null;

/** Roda uma regra (respeita janela e limite diário). Devolve quantos avaliou. */
export async function runRule(
  rule: FollowUpRule,
  now = new Date()
): Promise<number> {
  if (!rule.isActive || rule.trigger === "agent_task") return 0;
  // Central da IA (18/12/2026)
  if (!(await aiEnabled(rule.companyId, "followUp"))) return 0;
  const window = rule.sendWindow || DEFAULT_SEND_WINDOW;
  if (nextAllowedTime(now, window).getTime() !== now.getTime()) return 0;
  const sent = (await sentToday([rule.id]))[rule.id] || 0;
  const remaining = (Number(rule.dailyLimit) || DEFAULTS.dailyLimit) - sent;
  if (remaining <= 0) return 0;
  const list = await findCandidates(
    rule,
    Math.min(remaining, BATCH_PER_RULE),
    now
  );
  await rule.update({ lastRunAt: now });
  let count = 0;
  // eslint-disable-next-line no-restricted-syntax
  for (const c of list) {
    // eslint-disable-next-line no-await-in-loop
    const result = await runProactiveTurn({
      companyId: rule.companyId,
      agentId: rule.agentId,
      contactId: c.contactId,
      ticketId: c.ticketId,
      dealId: c.dealId,
      whatsappId: rule.whatsappId || c.whatsappId,
      trigger: rule.trigger as FollowUpTrigger,
      reason: reasonFor(rule, c),
      goal: rule.goal,
      template: templateOf(rule),
      attempt: c.attempts + 1,
      maxAttempts: rule.maxAttempts,
      notifyOwner: rule.notifyOwner
    });
    // eslint-disable-next-line no-await-in-loop
    await recordAction(rule.companyId, {
      ruleId: rule.id,
      agentId: rule.agentId,
      contactId: c.contactId,
      dealId: c.dealId,
      trigger: rule.trigger,
      result
    });
    count += 1;
  }
  return count;
}

/** Tarefas que a própria IA agendou e venceram. */
export async function processAgentTasks(now = new Date()): Promise<number> {
  const due = await CrmTask.findAll({
    where: {
      status: "open",
      notifiedAt: null,
      assigneeAgentId: { [Op.ne]: null },
      dueAt: { [Op.lte]: now }
    },
    order: [["dueAt", "ASC"]],
    limit: 20
  });
  if (!due.length) return 0;
  // eslint-disable-next-line global-require
  const { finishAgentTask } = require("../CrmServices/TaskService");
  let n = 0;
  // eslint-disable-next-line no-restricted-syntax
  for (const task of due) {
    // eslint-disable-next-line no-await-in-loop
    // Central da IA desligada conta como regra desligada: a tarefa volta
    // para uma pessoa (o cliente estava esperando o retorno).
    const rule = (await aiEnabled(task.companyId, "followUp"))
      ? await FollowUpRule.findOne({
          where: {
            companyId: task.companyId,
            trigger: "agent_task",
            isActive: true
          }
        })
      : null;
    // Quem recebe a tarefa se a IA não puder fazer.
    const fallbackUser = async (): Promise<number | null> => {
      const contact = task.contactId
        ? await Contact.findByPk(task.contactId)
        : null;
      const owner = contact ? await getOwner(contact) : null;
      if (owner) return owner.id;
      if (task.ticketId) {
        const t = await Ticket.findByPk(task.ticketId, {
          attributes: ["userId"]
        });
        if (t?.userId) return t.userId;
      }
      if (task.createdBy) return task.createdBy;
      const admin = await User.findOne({
        where: { companyId: task.companyId, profile: "admin" },
        order: [["id", "ASC"]]
      });
      return admin?.id || null;
    };
    if (!rule || !task.contactId) {
      // eslint-disable-next-line no-await-in-loop
      await finishAgentTask(task.companyId, task.id, {
        done: false,
        note: !rule
          ? "o follow-up da IA para tarefas está desligado; tarefa devolvida para uma pessoa."
          : "tarefa sem cliente; devolvida para uma pessoa.",
        fallbackUserId: await fallbackUser()
      });
      n += 1;
      // eslint-disable-next-line no-continue
      continue;
    }
    const window = rule.sendWindow || DEFAULT_SEND_WINDOW;
    // fora da janela: espera (não marca nada)
    // eslint-disable-next-line no-continue
    if (nextAllowedTime(now, window).getTime() !== now.getTime()) continue;
    // eslint-disable-next-line no-await-in-loop
    const sent = (await sentToday([rule.id]))[rule.id] || 0;
    // eslint-disable-next-line no-continue
    if (sent >= (Number(rule.dailyLimit) || DEFAULTS.dailyLimit)) continue;
    // marca antes: nunca roda duas vezes
    // eslint-disable-next-line no-await-in-loop
    const [marked] = await CrmTask.update({ notifiedAt: new Date() } as any, {
      where: { id: task.id, notifiedAt: null }
    });
    // eslint-disable-next-line no-continue
    if (!marked) continue;
    const agentId = task.assigneeAgentId || rule.agentId;
    // eslint-disable-next-line no-await-in-loop
    const result = await runProactiveTurn({
      companyId: task.companyId,
      agentId,
      contactId: task.contactId,
      ticketId: task.ticketId,
      dealId: task.dealId,
      whatsappId: rule.whatsappId,
      trigger: "agent_task",
      reason: `você mesmo agendou este retorno: "${task.title}"${task.description ? ` (${String(task.description).slice(0, 300)})` : ""}`,
      goal: rule.goal,
      template: templateOf(rule),
      notifyOwner: rule.notifyOwner
    });
    // eslint-disable-next-line no-await-in-loop
    await recordAction(task.companyId, {
      ruleId: rule.id,
      taskId: task.id,
      agentId,
      contactId: task.contactId,
      dealId: task.dealId,
      trigger: "agent_task",
      result
    });
    if (result.status === "done" || result.status === "nothing") {
      // eslint-disable-next-line no-await-in-loop
      await finishAgentTask(task.companyId, task.id, {
        done: true,
        note:
          result.status === "done"
            ? `contato feito — "${String(result.summary).slice(0, 300)}"`
            : `decidiu não contatar — ${result.summary}`
      });
    } else {
      // eslint-disable-next-line no-await-in-loop
      await finishAgentTask(task.companyId, task.id, {
        done: false,
        note: `não consegui fazer o contato (${result.summary}); tarefa devolvida.`,
        fallbackUserId: await fallbackUser()
      });
    }
    n += 1;
  }
  return n;
}

let ticking = false;

/** Worker (a cada 5 min): regras ativas + tarefas da IA. */
export async function processFollowUps(): Promise<number> {
  if (ticking) return 0;
  ticking = true;
  let total = 0;
  try {
    const now = new Date();
    total += await processAgentTasks(now);
    const rules = await FollowUpRule.findAll({
      where: { isActive: true, trigger: { [Op.ne]: "agent_task" } },
      order: [["id", "ASC"]]
    });
    // eslint-disable-next-line no-restricted-syntax
    for (const rule of rules) {
      try {
        // eslint-disable-next-line no-await-in-loop
        total += await runRule(rule, new Date());
      } catch (err: any) {
        logger.error(`[Follow-up] regra ${rule.id} falhou: ${err?.message}`);
      }
    }
  } finally {
    ticking = false;
  }
  return total;
}

/** A empresa tem a regra de tarefas da IA ligada? (para a ferramenta tarefa_criar) */
export async function agentTasksEnabled(companyId: number): Promise<boolean> {
  if (!(await aiEnabled(companyId, "followUp"))) return false;
  const r = await FollowUpRule.findOne({
    where: { companyId, trigger: "agent_task", isActive: true },
    attributes: ["id"]
  });
  return !!r;
}

/* ------------------------------------------------------------------ */
/* Histórico e pausa                                                   */
/* ------------------------------------------------------------------ */

export async function listActions(
  companyId: number,
  q: { ruleId?: any; status?: any; contactId?: any; pageNumber?: any }
) {
  const where: any = { companyId };
  if (q.ruleId) where.ruleId = Number(q.ruleId);
  if (q.contactId) where.contactId = Number(q.contactId);
  if (
    q.status &&
    ["done", "nothing", "skipped", "failed"].includes(String(q.status))
  )
    where.status = String(q.status);
  const page = Math.max(1, Number(q.pageNumber) || 1);
  const limit = 40;
  const { rows, count } = await FollowUpAction.findAndCountAll({
    where,
    include: [
      {
        model: Contact,
        attributes: ["id", "name", "number", "followUpPaused"]
      },
      { model: FollowUpRule, attributes: ["id", "name"] },
      { model: AIAgent, attributes: ["id", "name"] },
      { model: CrmDeal, attributes: ["id", "title"] },
      { model: Ticket, attributes: ["id", "uuid"] },
      { model: User, attributes: ["id", "name"] }
    ],
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit
  });
  return {
    actions: rows.map(a => ({
      id: a.id,
      trigger: a.trigger,
      status: a.status,
      kind: a.kind,
      summary: a.summary,
      createdAt: a.createdAt,
      taskId: a.taskId,
      contact: a.contact
        ? {
            id: a.contact.id,
            name: a.contact.name,
            number: a.contact.number,
            followUpPaused: !!a.contact.followUpPaused
          }
        : null,
      rule: a.rule ? { id: a.rule.id, name: a.rule.name } : null,
      agent: a.agent ? { id: a.agent.id, name: a.agent.name } : null,
      deal: a.deal ? { id: a.deal.id, title: a.deal.title } : null,
      ticketUuid: a.ticket?.uuid || null,
      notifiedUser: a.notifiedUser
        ? { id: a.notifiedUser.id, name: a.notifiedUser.name }
        : null
    })),
    count,
    hasMore: page * limit < count
  };
}

export async function listPaused(companyId: number) {
  const contacts = await Contact.findAll({
    where: { companyId, followUpPaused: true },
    attributes: ["id", "name", "number", "updatedAt"],
    order: [["updatedAt", "DESC"]],
    limit: 500
  });
  return contacts.map(c => ({
    id: c.id,
    name: c.name,
    number: c.number,
    updatedAt: c.updatedAt
  }));
}

export async function setContactPaused(
  companyId: number,
  contactId: number,
  paused: boolean
) {
  const contact = await Contact.findOne({
    where: { id: contactId, companyId }
  });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  await contact.update({ followUpPaused: !!paused });
  emit(companyId, "paused", { contactId, paused: !!paused });
  return { id: contact.id, followUpPaused: !!paused };
}

/** Painel do contato: pausado? e os últimos follow-ups da IA. */
export async function contactFollowUp(companyId: number, contactId: number) {
  const contact = await Contact.findOne({
    where: { id: contactId, companyId },
    attributes: ["id", "followUpPaused"]
  });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const last = await FollowUpAction.findAll({
    where: { companyId, contactId, status: { [Op.in]: ["done", "nothing"] } },
    order: [["createdAt", "DESC"]],
    limit: 3,
    attributes: ["id", "trigger", "status", "kind", "summary", "createdAt"]
  });
  return {
    id: contact.id,
    followUpPaused: !!contact.followUpPaused,
    last: last.map(a => ({
      id: a.id,
      trigger: a.trigger,
      status: a.status,
      kind: a.kind,
      summary: a.summary,
      createdAt: a.createdAt
    }))
  };
}
