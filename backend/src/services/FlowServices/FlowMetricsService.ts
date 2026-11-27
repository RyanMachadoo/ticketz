import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Flow from "../../models/Flow";
import FlowRun from "../../models/FlowRun";
import FlowRunLog from "../../models/FlowRunLog";
import FlowVersion from "../../models/FlowVersion";
import Message from "../../models/Message";
import { MetricsFilters } from "../CrmServices/MetricsService";
import { sanitizeGraph } from "./flowCatalog";

/**
 * Métricas dos fluxos (fase 3). Execuções de TESTE ficam de fora.
 * Período = execuções INICIADAS no período (o modo safra/atividade do CRM não
 * se aplica aqui).
 *
 *  - Execuções e falhas: status atual das execuções iniciadas no período.
 *  - Passagem por bloco: quantas execuções passaram em cada bloco.
 *  - Respostas: por pergunta, distribuição das opções, sem resposta e tempo.
 *  - Entrega e leitura: status da Meta (ack) das mensagens que os fluxos
 *    enviaram (wamid guardado no registro do bloco).
 */

const STATUSES = ["running", "waiting", "completed", "failed", "cancelled"];
const MSG_TYPES = ["send_template", "send_text", "ask"];
const round = (v: number, d = 1): number => Math.round(v * 10 ** d) / 10 ** d;
const rate = (a: number, b: number): number | null => (b > 0 ? round((a / b) * 100, 1) : null);

interface Delivery {
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  unknown: number;
}
const emptyDelivery = (): Delivery => ({ sent: 0, delivered: 0, read: 0, failed: 0, unknown: 0 });

/** ack do ticketz: 0 falhou (oficial) | 1 enviada | 2 entregue | 3 lida. */
function addAck(d: Delivery, ack: number | undefined): void {
  if (ack === undefined || ack === null) d.unknown += 1;
  else if (ack >= 3) d.read += 1;
  else if (ack === 2) d.delivered += 1;
  else if (ack === 1) d.sent += 1;
  else d.failed += 1;
}

const finishDelivery = (d: Delivery) => {
  const total = d.sent + d.delivered + d.read + d.failed + d.unknown;
  return {
    ...d,
    total,
    // "entregues" inclui as lidas (toda lida foi entregue)
    deliveredRate: rate(d.delivered + d.read, total),
    readRate: rate(d.read, total),
    failedRate: rate(d.failed, total)
  };
};

async function runsInPeriod(companyId: number, f: MetricsFilters, flowId?: number) {
  const where: any = { companyId, isTest: false, createdAt: { [Op.between]: [f.from, f.to] } };
  if (flowId) where.flowId = flowId;
  return (await FlowRun.findAll({
    where,
    attributes: ["id", "flowId", "status", "lastError", "createdAt", "finishedAt"],
    raw: true
  })) as any[];
}

async function logsOf(runIds: number[]) {
  if (!runIds.length) return [] as any[];
  const out: any[] = [];
  // lotes para não estourar o IN
  for (let i = 0; i < runIds.length; i += 5000) {
    // eslint-disable-next-line no-await-in-loop
    const part = (await FlowRunLog.findAll({
      where: { runId: { [Op.in]: runIds.slice(i, i + 5000) } },
      attributes: ["id", "runId", "nodeId", "nodeType", "status", "message", "data", "createdAt"],
      order: [["id", "ASC"]],
      raw: true
    })) as any[];
    out.push(...part);
  }
  return out;
}

async function acksOf(wamids: string[]): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  for (let i = 0; i < wamids.length; i += 5000) {
    // eslint-disable-next-line no-await-in-loop
    const rows = (await Message.findAll({
      where: { id: { [Op.in]: wamids.slice(i, i + 5000) } },
      attributes: ["id", "ack"],
      raw: true
    })) as any[];
    rows.forEach(r => map.set(String(r.id), Number(r.ack)));
  }
  return map;
}

const statusCount = (runs: any[]) => {
  const c: Record<string, number> = {};
  STATUSES.forEach(s => {
    c[s] = 0;
  });
  runs.forEach(r => {
    c[r.status] = (c[r.status] || 0) + 1;
  });
  const finished = c.completed + c.failed + c.cancelled;
  return {
    started: runs.length,
    ...c,
    inProgress: c.running + c.waiting,
    completionRate: rate(c.completed, finished),
    failRate: rate(c.failed, finished)
  };
};

const normalizeError = (msg: string): string =>
  String(msg || "erro")
    .replace(/\d{8,}/g, "#")
    .replace(/"[^"]{0,80}"/g, '"…"')
    .slice(0, 160);

/** Resumo de todos os fluxos (aba Fluxos da página de métricas). */
export async function getFlowsMetrics(companyId: number, f: MetricsFilters) {
  const flows = await Flow.findAll({
    where: { companyId },
    attributes: ["id", "name", "isActive", "triggerType", "publishedVersionId"],
    order: [["name", "ASC"]],
    raw: true
  });
  const runs = await runsInPeriod(companyId, f);
  const logs = await logsOf(runs.map(r => r.id));
  const wamids = logs
    .filter(l => MSG_TYPES.includes(l.nodeType) && l.data?.wamid)
    .map(l => String(l.data.wamid));
  const acks = await acksOf(Array.from(new Set(wamids)));
  const runFlow = new Map<number, number>();
  runs.forEach(r => runFlow.set(r.id, r.flowId));

  const errors = new Map<string, { count: number; flowIds: Set<number> }>();
  logs
    .filter(l => l.status === "error" && !l.data?.retry)
    .forEach(l => {
      const k = `${l.nodeType}: ${normalizeError(l.message)}`;
      const cur = errors.get(k) || { count: 0, flowIds: new Set<number>() };
      cur.count += 1;
      cur.flowIds.add(runFlow.get(l.runId)!);
      errors.set(k, cur);
    });

  const rows = flows
    .map(fl => {
      const fr = runs.filter(r => r.flowId === fl.id);
      const ids = new Set(fr.map(r => r.id));
      const fl_logs = logs.filter(l => ids.has(l.runId));
      const delivery = emptyDelivery();
      fl_logs
        .filter(l => MSG_TYPES.includes(l.nodeType) && l.data && "wamid" in l.data && l.status !== "error")
        .forEach(l => addAck(delivery, l.data.wamid ? acks.get(String(l.data.wamid)) : undefined));
      const asked = fl_logs.filter(l => l.data?.kind === "asked").length;
      const replies = fl_logs.filter(l => l.data?.kind === "reply");
      const timeouts = fl_logs.filter(l => l.data?.kind === "timeout").length;
      const times = replies.map(l => Number(l.data.responseMs)).filter(v => Number.isFinite(v) && v >= 0);
      return {
        flowId: fl.id,
        name: fl.name,
        isActive: fl.isActive,
        triggerType: fl.triggerType,
        published: !!fl.publishedVersionId,
        ...statusCount(fr),
        delivery: finishDelivery(delivery),
        questions: {
          asked,
          answered: replies.length,
          timeout: timeouts,
          responseRate: rate(replies.length, asked),
          avgResponseMin: times.length ? round(times.reduce((a, b) => a + b, 0) / times.length / 60000, 1) : null
        }
      };
    })
    .filter(r => r.isActive || r.started);

  const totalDelivery = emptyDelivery();
  rows.forEach(r => {
    totalDelivery.sent += r.delivery.sent;
    totalDelivery.delivered += r.delivery.delivered;
    totalDelivery.read += r.delivery.read;
    totalDelivery.failed += r.delivery.failed;
    totalDelivery.unknown += r.delivery.unknown;
  });

  return {
    filters: { from: f.from, to: f.to },
    summary: { ...statusCount(runs), delivery: finishDelivery(totalDelivery), activeFlows: flows.filter(x => x.isActive).length },
    flows: rows,
    topErrors: Array.from(errors.entries())
      .map(([error, v]) => ({ error, count: v.count, flows: Array.from(v.flowIds).length }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15)
  };
}

/** Métricas de UM fluxo, por bloco (aba Métricas do editor). */
export async function getFlowMetrics(companyId: number, flowId: number, f: MetricsFilters) {
  const flow = await Flow.findOne({ where: { id: flowId, companyId } });
  if (!flow) throw new AppError("ERR_FLOW_NOT_FOUND", 404);
  // Desenho: versão publicada (é a que roda); sem publicação, o rascunho.
  let graph = sanitizeGraph(flow.graph);
  if (flow.publishedVersionId) {
    const v = await FlowVersion.findByPk(flow.publishedVersionId);
    if (v) graph = sanitizeGraph(v.graph);
  }
  const runs = await runsInPeriod(companyId, f, flowId);
  const logs = await logsOf(runs.map(r => r.id));
  const wamids = logs.filter(l => MSG_TYPES.includes(l.nodeType) && l.data?.wamid).map(l => String(l.data.wamid));
  const acks = await acksOf(Array.from(new Set(wamids)));
  const waitingNow = (await FlowRun.findAll({
    where: { companyId, flowId, isTest: false, status: "waiting", createdAt: { [Op.between]: [f.from, f.to] } },
    attributes: ["waitingNodeId"],
    raw: true
  })) as any[];

  interface NodeStat {
    reached: Set<number>;
    ok: Set<number>;
    errors: Set<number>;
    handles: Record<string, number>;
    delivery: Delivery;
    asked: number;
    replies: number;
    timeouts: number;
    responseMs: number[];
    options: Record<string, number>;
    errorMessages: Record<string, number>;
  }
  const stats = new Map<string, NodeStat>();
  const stat = (id: string): NodeStat => {
    if (!stats.has(id)) {
      stats.set(id, {
        reached: new Set(),
        ok: new Set(),
        errors: new Set(),
        handles: {},
        delivery: emptyDelivery(),
        asked: 0,
        replies: 0,
        timeouts: 0,
        responseMs: [],
        options: {},
        errorMessages: {}
      });
    }
    return stats.get(id)!;
  };

  logs.forEach(l => {
    if (!l.nodeId) return;
    const s = stat(l.nodeId);
    s.reached.add(l.runId);
    if (l.status === "ok") s.ok.add(l.runId);
    if (l.status === "error" && !l.data?.retry) {
      s.errors.add(l.runId);
      const k = normalizeError(l.message);
      s.errorMessages[k] = (s.errorMessages[k] || 0) + 1;
    }
    (Array.isArray(l.data?.handles) ? l.data.handles : []).forEach((h: string) => {
      s.handles[h] = (s.handles[h] || 0) + 1;
    });
    if (MSG_TYPES.includes(l.nodeType) && l.data && "wamid" in l.data && l.status !== "error") {
      addAck(s.delivery, l.data.wamid ? acks.get(String(l.data.wamid)) : undefined);
    }
    if (l.data?.kind === "asked") s.asked += 1;
    if (l.data?.kind === "timeout") s.timeouts += 1;
    if (l.data?.kind === "reply") {
      s.replies += 1;
      const ms = Number(l.data.responseMs);
      if (Number.isFinite(ms) && ms >= 0) s.responseMs.push(ms);
      const h = Array.isArray(l.data.handles) ? l.data.handles[0] : "reply";
      s.options[h] = (s.options[h] || 0) + 1;
    }
  });
  // Falhas definitivas registradas pelo motor no erro final contam como "error".

  const nodes: Record<string, any> = {};
  graph.nodes.forEach(n => {
    const s = stats.get(n.id);
    const waiting = waitingNow.filter(w => w.waitingNodeId === n.id).length;
    nodes[n.id] = {
      reached: s ? s.reached.size : 0,
      ok: s ? s.ok.size : 0,
      errors: s ? s.errors.size : 0,
      waitingNow: waiting,
      handles: s ? s.handles : {},
      delivery: s && MSG_TYPES.includes(n.type) ? finishDelivery(s.delivery) : null,
      topErrors: s
        ? Object.entries(s.errorMessages)
            .map(([error, count]) => ({ error, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)
        : []
    };
  });

  const questions = graph.nodes
    .filter(n => n.type === "ask" || n.type === "wait_reply")
    .map(n => {
      const s = stats.get(n.id);
      const buttons: string[] = n.type === "ask" && Array.isArray(n.data?.buttons) ? n.data.buttons.map(String) : [];
      const options = n.type === "ask"
        ? [
            ...buttons.map((b, i) => ({ handle: `opt_${i}`, label: b, count: s?.options[`opt_${i}`] || 0 })),
            { handle: "other", label: null, count: s?.options.other || 0 }
          ]
        : [{ handle: "reply", label: null, count: s?.options.reply || 0 }];
      const answered = s?.replies || 0;
      const times = s?.responseMs || [];
      const sorted = [...times].sort((a, b) => a - b);
      return {
        nodeId: n.id,
        type: n.type,
        label: n.data?.label || null,
        asked: s?.asked || 0,
        answered,
        timeout: s?.timeouts || 0,
        waitingNow: waitingNow.filter(w => w.waitingNodeId === n.id).length,
        responseRate: rate(answered, s?.asked || 0),
        avgResponseMin: times.length ? round(times.reduce((a, b) => a + b, 0) / times.length / 60000, 1) : null,
        medianResponseMin: sorted.length ? round(sorted[Math.floor(sorted.length / 2)] / 60000, 1) : null,
        options: options.map(o => ({ ...o, share: rate(o.count, answered) }))
      };
    });

  const total = emptyDelivery();
  graph.nodes.forEach(n => {
    const d = stats.get(n.id)?.delivery;
    if (!d || !MSG_TYPES.includes(n.type)) return;
    total.sent += d.sent;
    total.delivered += d.delivered;
    total.read += d.read;
    total.failed += d.failed;
    total.unknown += d.unknown;
  });

  return {
    filters: { from: f.from, to: f.to },
    flow: { id: flow.id, name: flow.name, publishedVersionId: flow.publishedVersionId },
    graph,
    summary: { ...statusCount(runs), delivery: finishDelivery(total) },
    nodes,
    questions
  };
}
