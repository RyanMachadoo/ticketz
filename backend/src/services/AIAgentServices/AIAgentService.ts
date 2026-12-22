import AppError from "../../errors/AppError";
import AIAgent from "../../models/AIAgent";
import Queue from "../../models/Queue";
import { RECOMMENDED_MODES, sanitizeSystemTools } from "./AgentSystemTools";
import { DEFAULT_CLAUDE_MODEL } from "./ClaudeModels";
import Company from "../../models/Company";
import { presetFor } from "../AgentBuilderServices/presets";
import { assertCanActivate } from "../AgentBuilderServices/activation";

/**
 * CRUD dos agentes de IA + vínculo com filas (Queue.aiAgentId).
 * A chave da API nunca é devolvida ao frontend; expomos apenas `hasApiKey`.
 */

export interface AIAgentData {
  name?: string;
  apiKey?: string;
  anthropicWorkspaceId?: string | null;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
  tools?: any[];
  maxToolSteps?: number;
  isActive?: boolean;
  queueIds?: number[];
  transferQueueId?: number | null;
  guardrails?: any;
  inactivityTimeoutMinutes?: number;
  conversationResetDays?: number;
  campaigns?: any[];
  repeatTransferThreshold?: number;
  sellers?: any[];
  sellerNotifyWhatsappId?: number | null;
  sellerTemplateName?: string | null;
  sellerTemplateLang?: string;
  systemTools?: any;
  // só na criação (time-line)
  area?: string;
  about?: string;
  company?: string;
  apiKeyFromAgentId?: number;
}

/** Normaliza a lista de vendedores do rodízio vinda da UI. */
function sanitizeSellers(raw: any): any[] {
  if (!Array.isArray(raw)) return [];
  const toAliases = (v: any): string[] =>
    Array.isArray(v)
      ? v.map(x => String(x || "").trim()).filter(Boolean)
      : typeof v === "string"
      ? v
          .split(/[\n,;]+/)
          .map(s => s.trim())
          .filter(Boolean)
      : [];
  return raw
    .map(s => ({
      nome: String(s?.nome || "").trim().slice(0, 80),
      numero: String(s?.numero || "").replace(/\D/g, "").slice(0, 15),
      aliases: toAliases(s?.aliases).slice(0, 8),
      ativo: s?.ativo === undefined ? true : !!s.ativo
    }))
    .filter(s => s.nome && s.numero)
    .slice(0, 50);
}

/** Normaliza a lista de campanhas vinda da UI. */
function sanitizeCampaigns(raw: any): any[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(c => ({
      titulo: String(c?.titulo || "").trim().slice(0, 120),
      descricao: String(c?.descricao || "").trim().slice(0, 600),
      validade: String(c?.validade || "").trim().slice(0, 60),
      ativo: c?.ativo === undefined ? true : !!c.ativo
    }))
    .filter(c => c.titulo || c.descricao)
    .slice(0, 20);
}

/** Normaliza/saneia a config de guardrails recebida da UI. */
function sanitizeGuardrails(raw: any): any {
  const g = raw && typeof raw === "object" ? raw : {};
  const toArr = (v: any): string[] =>
    Array.isArray(v)
      ? v.map(x => String(x || "").trim()).filter(Boolean)
      : typeof v === "string"
      ? v
          .split(/[\n,;]+/)
          .map(s => s.trim())
          .filter(Boolean)
      : [];
  const n = Number(g.maxToolCallsPerTurn);
  return {
    maxToolCallsPerTurn: Number.isFinite(n) && n > 0 ? Math.floor(n) : 0,
    allowedDomains: toArr(g.allowedDomains),
    blockedDomains: toArr(g.blockedDomains),
    blockedKeywords: toArr(g.blockedKeywords),
    maskPii: !!g.maskPii
  };
}

/** Serializa o agente para a UI: sem a chave, com hasApiKey e queueIds. */
export async function serializeAgent(agent: AIAgent): Promise<any> {
  const queues = await Queue.findAll({
    where: { aiAgentId: agent.id },
    attributes: ["id", "name", "color"]
  });
  const plain = agent.toJSON() as any;
  delete plain.apiKey;
  // A time-line é grande e só interessa à tela de criação (rota /builder).
  delete plain.blueprint;
  delete plain.draft;
  return {
    ...plain,
    hasApiKey: !!agent.apiKey,
    timeline: !!agent.blueprint || agent.buildStatus === "draft",
    hasDraft: !!agent.draft,
    queueIds: queues.map(q => q.id),
    queues
  };
}

async function syncQueues(
  agent: AIAgent,
  queueIds: number[] | undefined,
  companyId: number
): Promise<void> {
  if (!Array.isArray(queueIds)) return;

  // Limpa filas que apontavam para este agente e saíram da seleção.
  const current = await Queue.findAll({
    where: { aiAgentId: agent.id, companyId },
    attributes: ["id"]
  });
  const toClear = current
    .map(q => q.id)
    .filter(id => !queueIds.includes(id));
  if (toClear.length) {
    await Queue.update(
      { aiAgentId: null },
      { where: { id: toClear, companyId } }
    );
  }

  // Vincula as filas selecionadas a este agente.
  if (queueIds.length) {
    await Queue.update(
      { aiAgentId: agent.id },
      { where: { id: queueIds, companyId } }
    );
  }
}

export async function listAgents(companyId: number): Promise<any[]> {
  const agents = await AIAgent.findAll({
    where: { companyId },
    order: [["name", "ASC"]]
  });
  return Promise.all(agents.map(a => serializeAgent(a)));
}

export async function showAgent(
  id: number | string,
  companyId: number
): Promise<any> {
  const agent = await AIAgent.findByPk(id);
  if (!agent || agent.companyId !== companyId) {
    throw new AppError("ERR_NO_AGENT_FOUND", 404);
  }
  return serializeAgent(agent);
}

/** Usado internamente (inclui a chave) — não expor via HTTP. */
export async function getAgentRaw(
  id: number,
  companyId: number
): Promise<AIAgent | null> {
  const agent = await AIAgent.findByPk(id);
  if (!agent || agent.companyId !== companyId) return null;
  return agent;
}

const clampTemp = (v: any, fallback: number): number => {
  if (v === undefined || v === null || v === "") return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(1, Math.max(0, n));
};

export async function createAgent(
  data: AIAgentData,
  companyId: number
): Promise<any> {
  if (!data.name || data.name.trim().length < 2) {
    throw new AppError("ERR_AGENT_INVALID_NAME");
  }

  // A chave pode ser a mesma de outro agente da empresa.
  const source = data.apiKeyFromAgentId
    ? await getAgentRaw(Number(data.apiKeyFromAgentId), companyId)
    : null;
  const company =
    data.company ??
    (await Company.findByPk(companyId, { attributes: ["name"] }))?.name;
  const blueprint = presetFor(String(data.area || "other"), {
    name: data.name.trim(),
    company,
    about: data.about
  });
  if (data.systemPrompt) blueprint.extra = String(data.systemPrompt).slice(0, 6000);

  // Já nasce trabalhando no CRM, no modo recomendado (validado com o Ryan em
  // 18/12). Quem vende carro também recebe a consulta de estoque da empresa.
  let tools = Array.isArray(data.tools) ? data.tools : [];
  if (!data.tools && ["new_cars", "used_cars"].includes(blueprint.area)) {
    const others = await AIAgent.findAll({
      where: { companyId },
      attributes: ["tools"]
    });
    const stock = others
      .flatMap(a => a.tools || [])
      .find((t: any) => t?.kind === "estoque" && t.baseUrl);
    if (stock) tools = [stock];
  }

  const agent = await AIAgent.create({
    companyId,
    name: data.name.trim(),
    apiKey: data.apiKey || source?.apiKey || null,
    anthropicWorkspaceId:
      data.anthropicWorkspaceId || source?.anthropicWorkspaceId || null,
    // Todo agente nasce como rascunho desligado: só atende depois de passar na
    // prova e ser publicado (22/12/2026, validado com o Ryan).
    draft: {
      blueprint,
      ...(Array.isArray(data.queueIds) && data.queueIds.length
        ? { queueIds: data.queueIds }
        : {})
    },
    buildStatus: "draft",
    model: data.model || DEFAULT_CLAUDE_MODEL,
    maxTokens: data.maxTokens ? Number(data.maxTokens) : 1024,
    temperature: clampTemp(data.temperature, 0.7),
    systemPrompt: "",
    tools,
    maxToolSteps: data.maxToolSteps ? Number(data.maxToolSteps) : 5,
    isActive: false,
    transferQueueId:
      data.transferQueueId === undefined || data.transferQueueId === null
        ? null
        : Number(data.transferQueueId),
    guardrails: sanitizeGuardrails(data.guardrails),
    systemTools: sanitizeSystemTools(data.systemTools || RECOMMENDED_MODES),
    inactivityTimeoutMinutes:
      data.inactivityTimeoutMinutes !== undefined
        ? Math.max(0, Math.floor(Number(data.inactivityTimeoutMinutes) || 0))
        : 0,
    conversationResetDays:
      data.conversationResetDays !== undefined
        ? Math.max(0, Math.floor(Number(data.conversationResetDays) || 0))
        : 3,
    campaigns: sanitizeCampaigns(data.campaigns),
    repeatTransferThreshold:
      data.repeatTransferThreshold !== undefined
        ? Math.max(0, Math.floor(Number(data.repeatTransferThreshold) || 0))
        : 3,
    sellers: sanitizeSellers(data.sellers),
    sellerRotationIndex: 0,
    sellerNotifyWhatsappId:
      data.sellerNotifyWhatsappId === undefined ||
      data.sellerNotifyWhatsappId === null ||
      `${data.sellerNotifyWhatsappId}` === ""
        ? null
        : Number(data.sellerNotifyWhatsappId),
    sellerTemplateName: data.sellerTemplateName
      ? String(data.sellerTemplateName).trim()
      : null,
    sellerTemplateLang: data.sellerTemplateLang
      ? String(data.sellerTemplateLang).trim()
      : "pt_BR"
  } as any);

  return serializeAgent(agent);
}

export async function updateAgent(
  id: number | string,
  data: AIAgentData,
  companyId: number
): Promise<any> {
  const agent = await AIAgent.findByPk(id);
  if (!agent || agent.companyId !== companyId) {
    throw new AppError("ERR_NO_AGENT_FOUND", 404);
  }

  if (data.isActive) assertCanActivate(agent);
  // Com time-line, as instruções só mudam ao publicar.
  const timeline = !!agent.blueprint || agent.buildStatus === "draft";

  const patch: any = {
    name: data.name !== undefined ? data.name.trim() : agent.name,
    anthropicWorkspaceId:
      data.anthropicWorkspaceId === undefined
        ? agent.anthropicWorkspaceId
        : data.anthropicWorkspaceId || null,
    model: data.model !== undefined ? data.model : agent.model,
    maxTokens:
      data.maxTokens !== undefined ? Number(data.maxTokens) : agent.maxTokens,
    temperature:
      data.temperature !== undefined
        ? clampTemp(data.temperature, Number(agent.temperature))
        : agent.temperature,
    systemPrompt:
      data.systemPrompt !== undefined && !timeline
        ? data.systemPrompt
        : agent.systemPrompt,
    tools: Array.isArray(data.tools) ? data.tools : agent.tools,
    maxToolSteps:
      data.maxToolSteps !== undefined
        ? Number(data.maxToolSteps)
        : agent.maxToolSteps,
    isActive: data.isActive !== undefined ? !!data.isActive : agent.isActive,
    transferQueueId:
      data.transferQueueId === undefined
        ? agent.transferQueueId
        : data.transferQueueId === null || `${data.transferQueueId}` === ""
        ? null
        : Number(data.transferQueueId),
    guardrails:
      data.guardrails === undefined
        ? agent.guardrails
        : sanitizeGuardrails(data.guardrails),
    systemTools:
      data.systemTools === undefined
        ? agent.systemTools
        : sanitizeSystemTools(data.systemTools),
    inactivityTimeoutMinutes:
      data.inactivityTimeoutMinutes === undefined
        ? agent.inactivityTimeoutMinutes
        : Math.max(0, Math.floor(Number(data.inactivityTimeoutMinutes) || 0)),
    conversationResetDays:
      data.conversationResetDays === undefined
        ? agent.conversationResetDays
        : Math.max(0, Math.floor(Number(data.conversationResetDays) || 0)),
    campaigns:
      data.campaigns === undefined
        ? agent.campaigns
        : sanitizeCampaigns(data.campaigns),
    repeatTransferThreshold:
      data.repeatTransferThreshold === undefined
        ? agent.repeatTransferThreshold
        : Math.max(0, Math.floor(Number(data.repeatTransferThreshold) || 0)),
    sellers:
      data.sellers === undefined ? agent.sellers : sanitizeSellers(data.sellers),
    sellerNotifyWhatsappId:
      data.sellerNotifyWhatsappId === undefined
        ? agent.sellerNotifyWhatsappId
        : data.sellerNotifyWhatsappId === null ||
          `${data.sellerNotifyWhatsappId}` === ""
        ? null
        : Number(data.sellerNotifyWhatsappId),
    sellerTemplateName:
      data.sellerTemplateName === undefined
        ? agent.sellerTemplateName
        : data.sellerTemplateName
        ? String(data.sellerTemplateName).trim()
        : null,
    sellerTemplateLang:
      data.sellerTemplateLang === undefined
        ? agent.sellerTemplateLang
        : String(data.sellerTemplateLang || "pt_BR").trim() || "pt_BR"
  };

  // Só troca a chave quando vier uma nova não vazia (mantém a atual caso contrário).
  if (data.apiKey !== undefined && data.apiKey !== "") {
    patch.apiKey = data.apiKey;
  }

  await agent.update(patch);
  // Rascunho não pode tirar a fila de quem está atendendo: guarda para depois.
  if (agent.buildStatus === "draft") {
    if (Array.isArray(data.queueIds))
      await agent.update({
        draft: { ...(agent.draft || {}), queueIds: data.queueIds }
      });
  } else await syncQueues(agent, data.queueIds, companyId);
  return serializeAgent(agent);
}

export async function deleteAgent(
  id: number | string,
  companyId: number
): Promise<void> {
  const agent = await AIAgent.findByPk(id);
  if (!agent || agent.companyId !== companyId) {
    throw new AppError("ERR_NO_AGENT_FOUND", 404);
  }
  // Desvincula as filas antes de remover (FK é SET NULL, mas garantimos).
  await Queue.update(
    { aiAgentId: null },
    { where: { aiAgentId: agent.id, companyId } }
  );
  await agent.destroy();
}
