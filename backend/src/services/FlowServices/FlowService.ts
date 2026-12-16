import { Op, fn, col } from "sequelize";
import AppError from "../../errors/AppError";
import Flow, { FlowSendWindow, FlowStopRules } from "../../models/Flow";
import FlowVersion from "../../models/FlowVersion";
import FlowRun from "../../models/FlowRun";
import FlowRunLog from "../../models/FlowRunLog";
import FlowTask from "../../models/FlowTask";
import Contact from "../../models/Contact";
import CreateOrUpdateContactService from "../ContactServices/CreateOrUpdateContactService";
import { sanitizeGraph, validateGraph, triggerKind, NODE_TYPES, ValidationIssue } from "./flowCatalog";
import { DEFAULT_SEND_WINDOW } from "./flowRuntime";
import { ensureDefaultFlows } from "./defaultFlows";
import {
  startRun,
  cancelRun,
  resolveConnection,
  triggerApiEvent,
  getRunGraph
} from "./FlowEngine";

const STATUSES = ["running", "waiting", "completed", "failed", "cancelled"];

export async function getFlow(companyId: number, flowId: number): Promise<Flow> {
  const flow = await Flow.findOne({
    where: { id: flowId, companyId },
    include: [{ model: FlowVersion, as: "publishedVersion", attributes: ["id", "version", "createdAt"] }]
  });
  if (!flow) throw new AppError("ERR_FLOW_NOT_FOUND", 404);
  return flow;
}

/** Lista os fluxos com a contagem de execuções por status. */
export async function listFlows(companyId: number): Promise<any[]> {
  await ensureDefaultFlows(companyId);
  const flows = await Flow.findAll({
    where: { companyId },
    include: [{ model: FlowVersion, as: "publishedVersion", attributes: ["id", "version", "createdAt"] }],
    order: [["name", "ASC"]]
  });
  const counts: any[] = await FlowRun.findAll({
    where: { companyId, isTest: false },
    attributes: ["flowId", "status", [fn("COUNT", col("id")), "total"]],
    group: ["flowId", "status"],
    raw: true
  });
  return flows.map(f => {
    const stats: Record<string, number> = {};
    STATUSES.forEach(s => {
      stats[s] = 0;
    });
    counts
      .filter(c => c.flowId === f.id)
      .forEach(c => {
        stats[c.status] = Number(c.total);
      });
    return { ...f.toJSON(), stats };
  });
}

/** Regras de parada (16/12/2026). */
const sanitizeStopRules = (r: any): FlowStopRules | null => {
  if (!r || typeof r !== "object") return null;
  const events = (Array.isArray(r.events) ? r.events : String(r.events || "").split(/[,;\s]+/))
    .map((e: any) => String(e || "").trim().toLowerCase())
    .filter((e: string) => /^[a-z0-9_.-]{2,60}$/.test(e));
  const out: FlowStopRules = { dealWon: !!r.dealWon, dealLost: !!r.dealLost, events: (Array.from(new Set(events)) as string[]).slice(0, 20) };
  return out.dealWon || out.dealLost || out.events.length ? out : null;
};

const sanitizeWindow = (w: any): FlowSendWindow => {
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
  return { enabled: !!w.enabled, days };
};

export async function createFlow(
  companyId: number,
  userId: number,
  data: { name?: string; description?: string }
): Promise<Flow> {
  const name = String(data.name || "").trim();
  if (!name) throw new AppError("ERR_FLOW_NAME_REQUIRED", 400);
  const flow = await Flow.create({
    companyId,
    name,
    description: data.description || null,
    isActive: false,
    graph: { nodes: [], edges: [] },
    hasDraftChanges: true,
    sendWindow: DEFAULT_SEND_WINDOW,
    reentry: "per_reference",
    createdBy: userId,
    updatedBy: userId
  } as any);
  return getFlow(companyId, flow.id);
}

export async function updateFlow(
  companyId: number,
  userId: number,
  flowId: number,
  data: any
): Promise<Flow> {
  const flow = await getFlow(companyId, flowId);
  const patch: any = { updatedBy: userId };
  if (data.name !== undefined) {
    const name = String(data.name || "").trim();
    if (!name) throw new AppError("ERR_FLOW_NAME_REQUIRED", 400);
    patch.name = name;
  }
  if (data.description !== undefined) patch.description = data.description || null;
  if (data.graph !== undefined) {
    patch.graph = sanitizeGraph(data.graph);
    patch.hasDraftChanges = true;
  }
  if (data.whatsappId !== undefined) patch.whatsappId = data.whatsappId ? Number(data.whatsappId) : null;
  if (data.sendWindow !== undefined) patch.sendWindow = sanitizeWindow(data.sendWindow);
  if (data.stopRules !== undefined) patch.stopRules = sanitizeStopRules(data.stopRules);
  await flow.update(patch);
  return getFlow(companyId, flowId);
}

/**
 * Publica o rascunho: valida e cria uma nova versão. Execuções em andamento
 * continuam na versão em que começaram.
 */
export async function publishFlow(
  companyId: number,
  userId: number,
  flowId: number
): Promise<{ flow?: Flow; issues?: ValidationIssue[] }> {
  const flow = await getFlow(companyId, flowId);
  const graph = sanitizeGraph(flow.graph);
  const issues = validateGraph(graph);
  if (issues.length) return { issues };

  const trigger = graph.nodes.find(n => NODE_TYPES[n.type]?.category === "trigger");
  const last = await FlowVersion.max("version", { where: { flowId } });
  const version = await FlowVersion.create({
    companyId,
    flowId,
    version: (Number(last) || 0) + 1,
    graph,
    triggerType: triggerKind(trigger.type),
    triggerConfig: trigger.data || {},
    publishedBy: userId
  } as any);
  await flow.update({
    publishedVersionId: version.id,
    triggerType: version.triggerType,
    triggerConfig: version.triggerConfig,
    hasDraftChanges: false,
    updatedBy: userId
  });
  return { flow: await getFlow(companyId, flowId) };
}

export async function setActive(
  companyId: number,
  flowId: number,
  active: boolean
): Promise<Flow> {
  const flow = await getFlow(companyId, flowId);
  if (active && !flow.publishedVersionId) throw new AppError("ERR_FLOW_NOT_PUBLISHED", 400);
  await flow.update({ isActive: !!active });
  return getFlow(companyId, flowId);
}

/** Exclui um fluxo pausado (execuções e histórico vão junto). */
export async function deleteFlow(companyId: number, flowId: number): Promise<void> {
  const flow = await getFlow(companyId, flowId);
  if (flow.isActive) throw new AppError("ERR_FLOW_ACTIVE", 400);
  const open = await FlowRun.findAll({
    where: { flowId, status: { [Op.in]: ["running", "waiting"] } }
  });
  for (const run of open) {
    // eslint-disable-next-line no-await-in-loop
    await cancelRun(run, "Fluxo excluído");
  }
  await flow.update({ publishedVersionId: null });
  await flow.destroy();
}

export async function listRuns(
  companyId: number,
  flowId: number,
  filters: { status?: string; page?: number; tests?: boolean }
): Promise<{ runs: FlowRun[]; count: number; hasMore: boolean }> {
  await getFlow(companyId, flowId);
  const limit = 30;
  const page = Math.max(1, Number(filters.page) || 1);
  const where: any = { companyId, flowId };
  if (filters.status && STATUSES.includes(filters.status)) where.status = filters.status;
  if (!filters.tests) where.isTest = false;
  const { rows, count } = await FlowRun.findAndCountAll({
    where,
    include: [{ model: Contact, attributes: ["id", "name", "number"] }],
    attributes: { exclude: ["context"] },
    order: [["id", "DESC"]],
    limit,
    offset: (page - 1) * limit
  });
  return { runs: rows, count, hasMore: count > page * limit };
}

/** Execução com os logs e o desenho da versão usada (para destacar o caminho). */
export async function getRun(companyId: number, runId: number): Promise<any> {
  const run = await FlowRun.findOne({
    where: { id: runId, companyId },
    include: [{ model: Contact, attributes: ["id", "name", "number"] }]
  });
  if (!run) throw new AppError("ERR_FLOW_RUN_NOT_FOUND", 404);
  const logs = await FlowRunLog.findAll({ where: { runId }, order: [["id", "ASC"]] });
  const pending = await FlowTask.findAll({
    where: { runId, status: "pending" },
    attributes: ["id", "nodeId", "kind", "runAt"],
    order: [["runAt", "ASC"]]
  });
  const graph = await getRunGraph(run);
  const plain: any = run.toJSON();
  if (plain.context) delete plain.context.__graph;
  return { run: plain, logs, pending, graph };
}

export async function cancelRunById(companyId: number, runId: number): Promise<void> {
  const run = await FlowRun.findOne({ where: { id: runId, companyId } });
  if (!run) throw new AppError("ERR_FLOW_RUN_NOT_FOUND", 404);
  await cancelRun(run, "Cancelada manualmente");
}

/** Acha o contato pelo número (com/sem 55 e 9º dígito) ou cria. */
export async function findOrCreateContactByNumber(
  companyId: number,
  rawNumber: string,
  name?: string
): Promise<Contact> {
  let digits = String(rawNumber || "").replace(/\D/g, "");
  if (!digits) throw new AppError("ERR_FLOW_NUMBER_REQUIRED", 400);
  if (!digits.startsWith("55") && digits.length <= 11) digits = `55${digits}`;
  const variants = new Set<string>([digits]);
  if (digits.length === 13) variants.add(digits.slice(0, 4) + digits.slice(5)); // sem o 9
  if (digits.length === 12) variants.add(`${digits.slice(0, 4)}9${digits.slice(4)}`); // com o 9
  const existing = await Contact.findOne({
    where: { companyId, number: { [Op.in]: Array.from(variants) }, isGroup: false }
  });
  if (existing) return existing;
  const conn = await resolveConnection(companyId, null);
  return CreateOrUpdateContactService({
    name: name || digits,
    number: digits,
    isGroup: false,
    companyId,
    channel: conn?.channel || "whatsapp"
  } as any);
}

/** Modo teste: roda o RASCUNHO para um contato, com esperas encurtadas. */
export async function startTest(
  companyId: number,
  userId: number,
  flowId: number,
  data: { contactId?: number; number?: string; variables?: Record<string, any> }
): Promise<{ runId?: number; issues?: ValidationIssue[] }> {
  const flow = await getFlow(companyId, flowId);
  const graph = sanitizeGraph(flow.graph);
  const issues = validateGraph(graph);
  if (issues.length) return { issues };
  const variables = data.variables && typeof data.variables === "object" ? data.variables : {};
  let contact: Contact | null = null;
  if (data.contactId) {
    contact = await Contact.findOne({ where: { id: Number(data.contactId), companyId } });
  } else if (data.number) {
    // "nome" nas variáveis vira o nome do contato só se ele ainda não existir
    contact = await findOrCreateContactByNumber(
      companyId,
      data.number,
      variables.nome ? String(variables.nome) : undefined
    );
  }
  if (!contact) throw new AppError("ERR_FLOW_TEST_CONTACT_REQUIRED", 400);
  const res = await startRun({
    flow,
    contact,
    graph,
    isTest: true,
    reference: variables.referencia ? String(variables.referencia) : null,
    payload: variables,
    startedBy: userId
  });
  if (!res.run) throw new AppError(res.skipped || "ERR_FLOW_TEST_FAILED", 400);
  return { runId: res.run.id };
}

/** Fluxos com gatilho manual ativos (para iniciar a partir do contato). */
export async function listManualFlows(companyId: number): Promise<Flow[]> {
  return Flow.findAll({
    where: { companyId, isActive: true, triggerType: "manual" },
    attributes: ["id", "name", "description"],
    order: [["name", "ASC"]]
  });
}

export async function startManual(
  companyId: number,
  userId: number,
  flowId: number,
  contactId: number,
  ticketId?: number | null
): Promise<{ runId?: number; skipped?: string }> {
  const flow = await getFlow(companyId, flowId);
  if (!flow.isActive || flow.triggerType !== "manual") throw new AppError("ERR_FLOW_NOT_MANUAL", 400);
  const contact = await Contact.findOne({ where: { id: contactId, companyId } });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const res = await startRun({ flow, contact, ticketId: ticketId || null, startedBy: userId, payload: {} });
  return res.run ? { runId: res.run.id } : { skipped: res.skipped };
}

/**
 * Evento do API interno (ex.: O.S encerrada). Mesmo contrato do antigo
 * POST /automations/trigger: { tipo|evento, numero, nome, dataEvento,
 * externalRef, loja, modelo, extra }.
 */
export async function handleApiEvent(companyId: number, body: any): Promise<any> {
  const eventKey = String(body?.evento || body?.tipo || "").trim();
  const numero = body?.numero;
  if (!eventKey || !numero) throw new AppError("campos obrigatórios: tipo (ou evento) e numero", 400);
  const contact = await findOrCreateContactByNumber(companyId, numero, body?.nome);
  const eventAt = body?.dataEvento ? new Date(body.dataEvento) : new Date();
  if (Number.isNaN(eventAt.getTime())) throw new AppError("dataEvento inválida (use ISO 8601)", 400);
  const payload: Record<string, any> = { ...(body?.extra || {}) };
  ["loja", "modelo", "placa", "nome"].forEach(k => {
    if (body?.[k] !== undefined && body?.[k] !== null) payload[k] = body[k];
  });
  const result = await triggerApiEvent(companyId, eventKey, contact, {
    reference: body?.externalRef ? String(body.externalRef) : null,
    eventAt,
    payload
  });
  return { evento: eventKey, contatoId: contact.id, ...result };
}
