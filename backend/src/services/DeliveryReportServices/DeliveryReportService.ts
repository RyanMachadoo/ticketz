import { QueryTypes } from "sequelize";
import XLSX from "xlsx";
import sequelize from "../../database";
import AppError from "../../errors/AppError";

/**
 * Relatórios de entrega (15/12/2026, validado com o Ryan): campanhas (oficial
 * e QR Code), conteúdos recorrentes e mensagens enviadas pelos fluxos, num só
 * lugar. Só administradores.
 *
 * Situação final de cada envio (exclusiva):
 *  - read       lida (toda lida também foi entregue)
 *  - delivered  só entregue (não lida)
 *  - sent       enviada, sem confirmação de entrega até agora
 *  - failed     falhou (recusada no envio ou falha informada pelo WhatsApp)
 *  - pending    ainda na fila
 *  - skipped    não enviada de propósito (opt-out, limite, contato inválido)
 *
 * Escalas de "ack" das mensagens:
 *  - conexão oficial (EvoHub): 0 falhou | 1 enviada | 2 entregue | 3 lida
 *  - conexão comum (Baileys):  -1 falhou | 0-2 enviada | 3 entregue | 4+ lida
 */

const DAY = 24 * 3600 * 1000;
const BRT = 3 * 3600 * 1000;
const BRT_OFFSET = "-03:00";
const REPLY_WINDOW_H = 72;
const MAX_ROWS = 300000;

export type Source = "campaign" | "content" | "flow";
export type Status = "read" | "delivered" | "sent" | "failed" | "pending" | "skipped";
export const SOURCES: Source[] = ["campaign", "content", "flow"];

export interface ReportFilters {
  whatsappIds?: number[]; // alcance por setor
  from: Date;
  to: Date;
  sources: Source[];
  whatsappId: number | null;
  item: string | null; // "campaign:12"
  template: string | null;
}

export interface Row {
  source: Source;
  itemKey: string;
  itemName: string;
  whatsappId: number | null;
  whatsappName: string;
  channel: "official" | "baileys";
  template: string;
  number: string;
  contactName: string;
  at: Date; // envio (ou criação, se ainda não enviado)
  status: Status;
  deliveredAt: Date | null;
  readAt: Date | null;
  reason: string | null;
  wamid: string | null;
  tracked: boolean; // há confirmação do WhatsApp para este envio?
  replied?: boolean;
  clicked?: boolean;
}

// ------------------------------------------------------------------ filtros

export function parseReportFilters(q: any): ReportFilters {
  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  const today = new Date(Date.now() - BRT).toISOString().slice(0, 10);
  const fromStr = dateRe.test(String(q?.from || "")) ? String(q.from) : `${today.slice(0, 8)}01`;
  const toStr = dateRe.test(String(q?.to || "")) ? String(q.to) : today;
  const from = new Date(`${fromStr}T00:00:00.000${BRT_OFFSET}`);
  const to = new Date(`${toStr}T23:59:59.999${BRT_OFFSET}`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
    throw new AppError("ERR_METRICS_INVALID_PERIOD", 400);
  }
  if (to.getTime() - from.getTime() > 366 * DAY) throw new AppError("ERR_REPORT_PERIOD_TOO_LONG", 400);
  const sources = String(q?.sources || "")
    .split(",")
    .map(s => s.trim())
    .filter((s): s is Source => (SOURCES as string[]).includes(s));
  const wid = Number(q?.whatsappId);
  const item = /^(campaign|content|flow):\d+$/.test(String(q?.item || "")) ? String(q.item) : null;
  const template = q?.template ? String(q.template).slice(0, 255) : null;
  return {
    from,
    to,
    sources: sources.length ? sources : SOURCES,
    whatsappId: Number.isInteger(wid) && wid > 0 ? wid : null,
    item,
    template
  };
}

// ------------------------------------------------------------ normalização

export function statusFromAck(ack: number | null | undefined, channel: "official" | "baileys"): Status {
  if (ack === null || ack === undefined) return "sent";
  const a = Number(ack);
  if (channel === "official") {
    if (a <= 0) return "failed";
    if (a === 1) return "sent";
    if (a === 2) return "delivered";
    return "read";
  }
  if (a < 0) return "failed";
  if (a <= 2) return "sent";
  if (a === 3) return "delivered";
  return "read";
}

const chan = (c: any): "official" | "baileys" => (c === "whatsapp_oficial" ? "official" : "baileys");
const d = (v: any): Date | null => (v ? new Date(v) : null);
const digits = (v: any) => String(v ?? "").replace(/\D/g, "");

// ---------------------------------------------------------------- leitura

async function campaignRows(companyId: number, f: ReportFilters): Promise<Row[]> {
  const rows = (await sequelize.query(
    `SELECT cs.id, cs.number, cs."createdAt", cs."deliveredAt", cs.wamid, cs."ackStatus",
            cs."ackDeliveredAt", cs."ackReadAt", cs."ackFailedAt", cs."failReason",
            c.id AS "campaignId", c.name AS "campaignName", c.status AS "campaignStatus",
            c."templateName", c."whatsappId", w.name AS "whatsappName", w.channel,
            cli.name AS "contactName"
       FROM "CampaignShipping" cs
       JOIN "Campaigns" c ON c.id = cs."campaignId"
       LEFT JOIN "Whatsapps" w ON w.id = c."whatsappId"
       LEFT JOIN "ContactListItems" cli ON cli.id = cs."contactId"
      WHERE c."companyId" = :companyId
        AND COALESCE(cs."deliveredAt", cs."ackFailedAt", cs."createdAt") BETWEEN :from AND :to
      LIMIT :limit`,
    { replacements: { companyId, from: f.from, to: f.to, limit: MAX_ROWS }, type: QueryTypes.SELECT }
  )) as any[];
  return rows.map(r => {
    const channel = chan(r.channel);
    let status: Status;
    if (r.ackFailedAt || r.ackStatus === "failed") status = "failed";
    else if (r.ackReadAt || r.ackStatus === "read") status = "read";
    else if (r.ackDeliveredAt || r.ackStatus === "delivered") status = "delivered";
    else if (r.deliveredAt) status = "sent";
    else status = ["CANCELADA", "FINALIZADA"].includes(r.campaignStatus) ? "skipped" : "pending";
    const at = d(r.deliveredAt) || d(r.ackFailedAt) || d(r.createdAt);
    return {
      source: "campaign" as Source,
      itemKey: `campaign:${r.campaignId}`,
      itemName: r.campaignName,
      whatsappId: r.whatsappId,
      whatsappName: r.whatsappName || "–",
      channel,
      template: r.templateName || "Texto",
      number: digits(r.number),
      contactName: r.contactName || "",
      at,
      status,
      deliveredAt: d(r.ackDeliveredAt) || (status === "read" ? d(r.ackReadAt) : null),
      readAt: d(r.ackReadAt),
      reason:
        status === "failed"
          ? r.failReason || "falha no envio"
          : status === "skipped"
          ? `campanha ${String(r.campaignStatus).toLowerCase()} antes do envio`
          : null,
      wamid: r.wamid || null,
      tracked: !!(r.wamid || r.ackStatus)
    };
  });
}

async function contentRows(companyId: number, f: ReportFilters): Promise<Row[]> {
  const rows = (await sequelize.query(
    `SELECT dl.id, dl.status, dl."scheduledAt", dl."sentAt", dl.wamid, dl.error, dl."createdAt",
            ct.id AS "contentId", ct.name AS "contentName", ct.channel AS "contentChannel",
            ct."templateName", ct."whatsappId", w.name AS "whatsappName", w.channel,
            co.number, co.name AS "contactName",
            m.ack, m."updatedAt" AS "ackAt"
       FROM "ContentDeliveries" dl
       JOIN "Contents" ct ON ct.id = dl."contentId"
       LEFT JOIN "Whatsapps" w ON w.id = ct."whatsappId"
       LEFT JOIN "Contacts" co ON co.id = dl."contactId"
       LEFT JOIN "Messages" m ON m.id = dl.wamid AND m."companyId" = dl."companyId"
      WHERE dl."companyId" = :companyId AND dl."isTest" = false
        AND COALESCE(dl."sentAt", dl."scheduledAt", dl."createdAt") BETWEEN :from AND :to
      LIMIT :limit`,
    { replacements: { companyId, from: f.from, to: f.to, limit: MAX_ROWS }, type: QueryTypes.SELECT }
  )) as any[];
  return rows.map(r => {
    const channel = chan(r.channel);
    let status: Status;
    if (r.status === "failed") status = "failed";
    else if (String(r.status).startsWith("skipped")) status = "skipped";
    else if (r.status === "sent") status = r.ack === null || r.ack === undefined ? "sent" : statusFromAck(r.ack, channel);
    else status = "pending";
    const skippedReason: Record<string, string> = {
      skipped_optout: "saiu da categoria (opt-out)",
      skipped_limit: r.error || "limite de frequência",
      skipped_invalid: r.error || "contato inválido"
    };
    return {
      source: "content" as Source,
      itemKey: `content:${r.contentId}`,
      itemName: r.contentName,
      whatsappId: r.whatsappId,
      whatsappName: r.whatsappName || "–",
      channel,
      template: r.contentChannel === "official" ? r.templateName || "Template" : "Texto",
      number: digits(r.number),
      contactName: r.contactName || "",
      at: d(r.sentAt) || d(r.scheduledAt) || d(r.createdAt),
      status,
      deliveredAt: status === "read" || status === "delivered" ? d(r.ackAt) : null,
      readAt: status === "read" ? d(r.ackAt) : null,
      reason: status === "failed" ? r.error || "falha no envio" : status === "skipped" ? skippedReason[r.status] || r.status : null,
      wamid: r.wamid || null,
      tracked: r.ack !== null && r.ack !== undefined
    };
  });
}

const FLOW_SEND_TYPES = ["send_template", "send_text", "ask", "ai_generate"];

async function flowRows(companyId: number, f: ReportFilters): Promise<Row[]> {
  const rows = (await sequelize.query(
    `SELECT l.id, l."nodeType", l.status, l.message, l.data->>'wamid' AS wamid, l."createdAt",
            fl.id AS "flowId", fl.name AS "flowName",
            COALESCE(t."whatsappId", fl."whatsappId") AS "whatsappId",
            w.name AS "whatsappName", w.channel,
            co.number, co.name AS "contactName",
            m.ack, m."updatedAt" AS "ackAt"
       FROM "FlowRunLogs" l
       JOIN "FlowRuns" r ON r.id = l."runId"
       JOIN "Flows" fl ON fl.id = r."flowId"
       LEFT JOIN "Contacts" co ON co.id = r."contactId"
       LEFT JOIN "Messages" m ON m.id = l.data->>'wamid' AND m."companyId" = r."companyId"
       LEFT JOIN "Tickets" t ON t.id = m."ticketId"
       LEFT JOIN "Whatsapps" w ON w.id = COALESCE(t."whatsappId", fl."whatsappId")
      WHERE r."companyId" = :companyId AND r."isTest" = false
        AND l."nodeType" IN (:types)
        AND ((l.status = 'error' AND NOT COALESCE(l.data->>'retry', 'false') = 'true') OR jsonb_exists(l.data, 'wamid'))
        AND COALESCE(l.data->>'kind', 'asked') = 'asked'
        AND l."createdAt" BETWEEN :from AND :to
      LIMIT :limit`,
    {
      replacements: { companyId, from: f.from, to: f.to, types: FLOW_SEND_TYPES, limit: MAX_ROWS },
      type: QueryTypes.SELECT
    }
  )) as any[];
  return rows.map(r => {
    const channel = chan(r.channel);
    const status: Status =
      r.status === "error" ? "failed" : r.ack === null || r.ack === undefined ? "sent" : statusFromAck(r.ack, channel);
    const tpl = /Template "([^"]+)"/.exec(String(r.message || ""));
    return {
      source: "flow" as Source,
      itemKey: `flow:${r.flowId}`,
      itemName: r.flowName,
      whatsappId: r.whatsappId ? Number(r.whatsappId) : null,
      whatsappName: r.whatsappName || "–",
      channel,
      template: tpl ? tpl[1] : r.nodeType === "send_template" ? "Template" : "Texto",
      number: digits(r.number),
      contactName: r.contactName || "",
      at: d(r.createdAt),
      status,
      deliveredAt: status === "read" || status === "delivered" ? d(r.ackAt) : null,
      readAt: status === "read" ? d(r.ackAt) : null,
      reason: status === "failed" ? String(r.message || "falha no envio").slice(0, 500) : null,
      wamid: r.wamid || null,
      tracked: r.ack !== null && r.ack !== undefined
    };
  });
}

/** Respostas (qualquer mensagem do contato em até 72h) e cliques (resposta citando o envio). */
async function markEngagement(companyId: number, rows: Row[], f: ReportFilters): Promise<void> {
  const sent = rows.filter(r => ["sent", "delivered", "read"].includes(r.status) && r.number);
  if (!sent.length) return;
  const numbers = Array.from(new Set(sent.map(r => r.number)));
  const until = new Date(f.to.getTime() + REPLY_WINDOW_H * 3600 * 1000);
  const byNumber = new Map<string, { at: number; quoted: string | null }[]>();
  for (let i = 0; i < numbers.length; i += 5000) {
    // eslint-disable-next-line no-await-in-loop
    const msgs = (await sequelize.query(
      `SELECT c.number, m."createdAt", m."quotedMsgId"
         FROM "Messages" m JOIN "Contacts" c ON c.id = m."contactId"
        WHERE m."companyId" = :companyId AND m."fromMe" = false
          AND m."createdAt" BETWEEN :from AND :until AND c.number IN (:numbers)`,
      {
        replacements: { companyId, from: f.from, until, numbers: numbers.slice(i, i + 5000) },
        type: QueryTypes.SELECT
      }
    )) as any[];
    msgs.forEach(m => {
      const k = digits(m.number);
      if (!byNumber.has(k)) byNumber.set(k, []);
      byNumber.get(k).push({ at: new Date(m.createdAt).getTime(), quoted: m.quotedMsgId || null });
    });
  }
  sent.forEach(r => {
    const list = byNumber.get(r.number);
    if (!list) return;
    const start = r.at.getTime();
    const end = start + REPLY_WINDOW_H * 3600 * 1000;
    r.replied = list.some(m => m.at > start && m.at <= end);
    r.clicked = !!r.wamid && list.some(m => m.quoted === r.wamid);
  });
}

export async function loadRows(companyId: number, f: ReportFilters): Promise<Row[]> {
  const parts = await Promise.all([
    f.sources.includes("campaign") ? campaignRows(companyId, f) : [],
    f.sources.includes("content") ? contentRows(companyId, f) : [],
    f.sources.includes("flow") ? flowRows(companyId, f) : []
  ]);
  let rows = ([] as Row[]).concat(...parts);
  // Gerente de setor: só os envios das conexões do setor (22/12/2026).
  if (f.whatsappIds) rows = rows.filter(r => f.whatsappIds.includes(r.whatsappId));
  if (f.whatsappId) rows = rows.filter(r => r.whatsappId === f.whatsappId);
  if (f.item) rows = rows.filter(r => r.itemKey === f.item);
  if (f.template) rows = rows.filter(r => r.template === f.template);
  await markEngagement(companyId, rows, f);
  return rows;
}

// ---------------------------------------------------------------- agregados

const round = (v: number, n = 1) => Math.round(v * 10 ** n) / 10 ** n;
const rate = (a: number, b: number): number | null => (b > 0 ? round((a / b) * 100) : null);
const avg = (xs: number[]): number | null => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

export interface Counters {
  total: number;
  attempted: number; // enviados + falhas
  sent: number; // sem confirmação
  delivered: number; // só entregues
  read: number;
  failed: number;
  pending: number;
  skipped: number;
  replied: number;
  clicked: number;
  deliveredRate: number | null; // (entregues + lidas) / tentados
  readRate: number | null; // lidas / tentados
  readOfDelivered: number | null; // lidas / (entregues + lidas)
  failedRate: number | null; // falhas / tentados
  replyRate: number | null; // respostas / (enviados com sucesso)
  clickRate: number | null;
  untracked: number; // enviados sem confirmação possível (ex.: campanha QR Code antiga)
  avgSecondsToDeliver: number | null;
  avgSecondsToRead: number | null;
}

export function count(rows: Row[]): Counters {
  const c: any = { total: rows.length, sent: 0, delivered: 0, read: 0, failed: 0, pending: 0, skipped: 0, replied: 0, clicked: 0, untracked: 0 };
  const toDeliver: number[] = [];
  const toRead: number[] = [];
  rows.forEach(r => {
    c[r.status] += 1;
    if (r.replied) c.replied += 1;
    if (r.clicked) c.clicked += 1;
    if (r.status === "sent" && !r.tracked) c.untracked += 1;
    if (r.deliveredAt && r.at && r.deliveredAt >= r.at) toDeliver.push((r.deliveredAt.getTime() - r.at.getTime()) / 1000);
    if (r.readAt && r.at && r.readAt >= r.at) toRead.push((r.readAt.getTime() - r.at.getTime()) / 1000);
  });
  const ok = c.sent + c.delivered + c.read;
  c.attempted = ok + c.failed;
  c.deliveredRate = rate(c.delivered + c.read, c.attempted);
  c.readRate = rate(c.read, c.attempted);
  c.readOfDelivered = rate(c.read, c.delivered + c.read);
  c.failedRate = rate(c.failed, c.attempted);
  c.replyRate = rate(c.replied, ok);
  c.clickRate = rate(c.clicked, ok);
  c.avgSecondsToDeliver = avg(toDeliver);
  c.avgSecondsToRead = avg(toRead);
  return c as Counters;
}

const groupBy = <K>(rows: Row[], key: (r: Row) => K): Map<K, Row[]> => {
  const m = new Map<K, Row[]>();
  rows.forEach(r => {
    const k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  });
  return m;
};

// Motivos de falha conhecidos da Meta/WhatsApp, em português.
const KNOWN_REASONS: [RegExp, string, string][] = [
  [/131026|undeliverable|not on whatsapp|não .*whatsapp|n[aã]o existe/i, "Número sem WhatsApp ou inalcançável", "Confira o número; remova da lista se continuar falhando."],
  [/131049|ecosystem|healthy ecosystem/i, "Bloqueado pela Meta para preservar o engajamento", "A Meta limita mensagens de marketing para quem recebe muitas. Espace os envios para esse contato."],
  [/131047|re-?engagement|24 ?h|janela de 24h/i, "Fora da janela de 24h", "Texto livre só vai para quem falou nas últimas 24h. Use um template."],
  [/131050|stop|opted out|marketing messages/i, "Contato optou por não receber marketing", "O cliente pediu à Meta para não receber marketing desta empresa."],
  [/130472|experiment/i, "Contato em experimento da Meta", "A Meta não entrega marketing para alguns usuários em teste. Nada a fazer."],
  [/131048|spam rate|limit/i, "Limite de envio atingido", "A conexão atingiu o limite da Meta. Reduza o volume ou aguarde."],
  [/132000|132001|132005|132007|132012|template|parameter|par[aâ]metro/i, "Problema no template", "Template inexistente, não aprovado ou com variáveis erradas."],
  [/131053|media|m[ií]dia|header/i, "Problema na mídia do template", "Imagem/arquivo do cabeçalho inválido ou inacessível."],
  [/131031|account.*(locked|restricted)|bloquead/i, "Conta da conexão bloqueada/restrita", "Verifique a conta no gerenciador da Meta."],
  [/falha ao enviar pela conex|not connected|ERR_WAPP|sess/i, "Conexão desconectada no momento do envio", "Verifique se a conexão (QR Code) estava conectada."],
  [/fora da janela/i, "Fora da janela de 24h", "Texto livre só vai para quem falou nas últimas 24h. Use um template."]
];

export function explainReason(reason: string | null): { label: string; hint: string } {
  const text = String(reason || "falha no envio");
  const known = KNOWN_REASONS.find(([re]) => re.test(text));
  if (known) return { label: known[1], hint: known[2] };
  return { label: text.length > 140 ? `${text.slice(0, 140)}…` : text, hint: "" };
}

const weekdayHour = (d: Date) => {
  const b = new Date(d.getTime() - BRT);
  return { wd: b.getUTCDay(), h: b.getUTCHours(), day: b.toISOString().slice(0, 10) };
};

export async function getDeliveryReport(companyId: number, f: ReportFilters) {
  return buildReport(await loadRows(companyId, f), f);
}

export function buildReport(rows: Row[], f: ReportFilters) {
  const summary = count(rows);

  // por envio (campanha / conteúdo / fluxo)
  const items = Array.from(groupBy(rows, r => r.itemKey).entries())
    .map(([key, rs]) => {
      const first = rs.reduce((a, r) => (r.at < a ? r.at : a), rs[0].at);
      const last = rs.reduce((a, r) => (r.at > a ? r.at : a), rs[0].at);
      const templates = Array.from(new Set(rs.map(r => r.template)));
      const conns = Array.from(new Set(rs.map(r => r.whatsappName)));
      return {
        key,
        source: rs[0].source,
        name: rs[0].itemName,
        whatsapp: conns.join(", "),
        template: templates.join(", "),
        firstAt: first,
        lastAt: last,
        ...count(rs)
      };
    })
    .sort((a, b) => +new Date(b.lastAt) - +new Date(a.lastAt));

  // motivos de falha
  const failedRows = rows.filter(r => r.status === "failed");
  const reasons = Array.from(groupBy(failedRows, r => explainReason(r.reason).label).entries())
    .map(([label, rs]) => ({
      label,
      hint: explainReason(rs[0].reason).hint,
      example: rs[0].reason,
      count: rs.length,
      share: rate(rs.length, failedRows.length),
      items: Array.from(new Set(rs.map(r => r.itemName))).slice(0, 8)
    }))
    .sort((a, b) => b.count - a.count);
  const skippedReasons = Array.from(groupBy(rows.filter(r => r.status === "skipped"), r => r.reason || "-").entries())
    .map(([label, rs]) => ({ label, count: rs.length }))
    .sort((a, b) => b.count - a.count);

  // números que falham repetidamente
  const failingNumbers = Array.from(groupBy(failedRows.filter(r => r.number), r => r.number).entries())
    .filter(([, rs]) => rs.length >= 2)
    .map(([number, rs]) => {
      const lastRow = rs.reduce((a, r) => (r.at > a.at ? r : a), rs[0]);
      const okCount = rows.filter(r => r.number === number && ["delivered", "read"].includes(r.status)).length;
      return {
        number,
        name: lastRow.contactName,
        failures: rs.length,
        delivered: okCount,
        lastAt: lastRow.at,
        lastReason: explainReason(lastRow.reason).label
      };
    })
    .sort((a, b) => b.failures - a.failures)
    .slice(0, 500);

  // conexões e templates
  const byConnection = Array.from(groupBy(rows, r => `${r.whatsappId || 0}`).entries())
    .map(([, rs]) => ({ whatsappId: rs[0].whatsappId, name: rs[0].whatsappName, channel: rs[0].channel, ...count(rs) }))
    .sort((a, b) => b.attempted - a.attempted);
  const byTemplate = Array.from(groupBy(rows, r => `${r.channel}|${r.template}`).entries())
    .map(([, rs]) => ({ template: rs[0].template, channel: rs[0].channel, ...count(rs) }))
    .sort((a, b) => b.attempted - a.attempted);
  const bySource = SOURCES.map(s => ({ source: s, ...count(rows.filter(r => r.source === s)) }));

  // dia a dia
  const days = new Map<string, Row[]>();
  rows.forEach(r => {
    const { day } = weekdayHour(r.at);
    if (!days.has(day)) days.set(day, []);
    days.get(day).push(r);
  });
  const daily = Array.from(days.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, rs]) => {
      const c = count(rs);
      return { day, read: c.read, delivered: c.delivered, sent: c.sent, failed: c.failed, attempted: c.attempted };
    });

  // melhor dia/horário: leitura por dia da semana e hora do envio
  const heat: { wd: number; h: number; attempted: number; read: number; readRate: number | null }[] = [];
  const cell = new Map<string, { attempted: number; read: number }>();
  rows
    .filter(r => ["sent", "delivered", "read", "failed"].includes(r.status))
    .forEach(r => {
      const { wd, h } = weekdayHour(r.at);
      const k = `${wd}-${h}`;
      if (!cell.has(k)) cell.set(k, { attempted: 0, read: 0 });
      const c = cell.get(k);
      c.attempted += 1;
      if (r.status === "read") c.read += 1;
    });
  for (let wd = 0; wd < 7; wd += 1) {
    for (let h = 0; h < 24; h += 1) {
      const c = cell.get(`${wd}-${h}`) || { attempted: 0, read: 0 };
      heat.push({ wd, h, attempted: c.attempted, read: c.read, readRate: rate(c.read, c.attempted) });
    }
  }
  const BUCKETS: [string, number][] = [
    ["até 5 min", 300],
    ["5 a 30 min", 1800],
    ["30 min a 2 h", 7200],
    ["2 a 6 h", 21600],
    ["6 a 24 h", 86400],
    ["mais de 24 h", Infinity]
  ];
  const readTimes = rows.filter(r => r.readAt && r.readAt >= r.at).map(r => (r.readAt.getTime() - r.at.getTime()) / 1000);
  let lower = 0;
  const timeToRead = BUCKETS.map(([label, upper]) => {
    const n = readTimes.filter(t => (lower === 0 ? t >= 0 : t > lower) && t <= upper).length;
    lower = upper;
    return { label, count: n, share: rate(n, readTimes.length) };
  });

  // engajamento por envio
  const engagement = items
    .filter(i => i.sent + i.delivered + i.read > 0)
    .map(i => ({
      key: i.key,
      source: i.source,
      name: i.name,
      reached: i.sent + i.delivered + i.read,
      read: i.read,
      replied: i.replied,
      clicked: i.clicked,
      replyRate: i.replyRate,
      clickRate: i.clickRate
    }))
    .sort((a, b) => (b.replyRate || 0) - (a.replyRate || 0));

  return {
    period: { from: f.from, to: f.to },
    replyWindowHours: REPLY_WINDOW_H,
    summary,
    bySource,
    items,
    daily,
    reasons,
    skippedReasons,
    failingNumbers,
    byConnection,
    byTemplate,
    heat,
    timeToRead,
    engagement,
    templates: Array.from(new Set(rows.map(r => r.template))).sort()
  };
}

export const STATUS_LABEL: Record<Status, string> = {
  read: "Lida",
  delivered: "Só entregue",
  sent: "Enviada (sem confirmação)",
  failed: "Falhou",
  pending: "Na fila",
  skipped: "Não enviada"
};
const SOURCE_LABEL: Record<Source, string> = { campaign: "Campanha", content: "Conteúdo", flow: "Fluxo" };

/** Destinatários de um envio (lista detalhada). */
export async function getRecipients(companyId: number, f: ReportFilters, status: string | null, page = 1) {
  if (!f.item) throw new AppError("ERR_REPORT_ITEM_REQUIRED", 400);
  let rows = await loadRows(companyId, f);
  if (status && (Object.keys(STATUS_LABEL) as string[]).includes(status)) rows = rows.filter(r => r.status === status);
  rows.sort((a, b) => +b.at - +a.at);
  const limit = 100;
  const start = (Math.max(1, page) - 1) * limit;
  return {
    count: rows.length,
    hasMore: rows.length > start + limit,
    recipients: rows.slice(start, start + limit).map(r => ({
      number: r.number,
      name: r.contactName,
      template: r.template,
      whatsapp: r.whatsappName,
      at: r.at,
      status: r.status,
      deliveredAt: r.deliveredAt,
      readAt: r.readAt,
      reason: r.reason ? explainReason(r.reason).label : null,
      rawReason: r.reason,
      replied: !!r.replied,
      clicked: !!r.clicked,
      tracked: r.tracked
    }))
  };
}

const fmt = (v: Date | null) =>
  v ? new Date(v.getTime() - BRT).toISOString().replace("T", " ").slice(0, 19) : "";
const pct = (v: number | null) => (v === null || v === undefined ? "" : v);
const dur = (s: number | null) => {
  if (s === null || s === undefined) return "";
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.round(s / 60)} min`;
  return `${round(s / 3600)} h`;
};

/** Excel com todas as visões e a lista detalhada. */
export async function exportDeliveryReport(companyId: number, f: ReportFilters): Promise<Buffer> {
  const all = await loadRows(companyId, f);
  const rep = buildReport(all, f);
  const rows = all.sort((a, b) => +b.at - +a.at).slice(0, 100000);
  const wb = XLSX.utils.book_new();
  const add = (name: string, data: any[]) =>
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.length ? data : [{ "": "Sem dados no período" }]), name);
  const counters = (c: Counters) => ({
    "Tentados (enviados + falhas)": c.attempted,
    Lidas: c.read,
    "Só entregues": c.delivered,
    "Enviadas sem confirmação": c.sent,
    Falharam: c.failed,
    "Na fila": c.pending,
    "Não enviadas": c.skipped,
    "Taxa de entrega (%)": pct(c.deliveredRate),
    "Taxa de leitura (%)": pct(c.readRate),
    "Leitura sobre entregues (%)": pct(c.readOfDelivered),
    "Taxa de falha (%)": pct(c.failedRate),
    Responderam: c.replied,
    "Taxa de resposta (%)": pct(c.replyRate),
    "Clicaram em botão": c.clicked,
    "Tempo médio até entregar": dur(c.avgSecondsToDeliver),
    "Tempo médio até ler": dur(c.avgSecondsToRead)
  });
  const s = rep.summary;
  add("Resumo", [
    { Indicador: "Período", Valor: `${fmt(f.from).slice(0, 10)} a ${fmt(f.to).slice(0, 10)}` },
    ...Object.entries(counters(s)).map(([k, v]) => ({ Indicador: k, Valor: v })),
    { Indicador: `Respostas consideradas`, Valor: `até ${REPLY_WINDOW_H}h depois do envio` }
  ]);
  add(
    "Por envio",
    rep.items.map(i => ({
      Tipo: SOURCE_LABEL[i.source],
      Nome: i.name,
      Conexão: i.whatsapp,
      Template: i.template,
      "Primeiro envio": fmt(new Date(i.firstAt)),
      "Último envio": fmt(new Date(i.lastAt)),
      ...counters(i)
    }))
  );
  add(
    "Detalhado",
    rows.map(r => ({
      Tipo: SOURCE_LABEL[r.source],
      Envio: r.itemName,
      Conexão: r.whatsappName,
      Template: r.template,
      Número: r.number,
      Contato: r.contactName,
      "Enviado em": fmt(r.at),
      Situação: STATUS_LABEL[r.status],
      "Entregue em": fmt(r.deliveredAt),
      "Lido em": fmt(r.readAt),
      Motivo: r.reason ? explainReason(r.reason).label : "",
      "Motivo (original)": r.reason || "",
      Respondeu: r.replied ? "sim" : "",
      "Clicou em botão": r.clicked ? "sim" : ""
    }))
  );
  add(
    "Motivos de falha",
    rep.reasons.map(r => ({ Motivo: r.label, "O que fazer": r.hint, Quantidade: r.count, "% das falhas": pct(r.share), Envios: r.items.join(", "), Exemplo: r.example }))
  );
  add(
    "Números com falha",
    rep.failingNumbers.map(n => ({ Número: n.number, Contato: n.name, Falhas: n.failures, "Entregas no período": n.delivered, "Última falha": fmt(new Date(n.lastAt)), "Último motivo": n.lastReason }))
  );
  add("Conexões", rep.byConnection.map(c => ({ Conexão: c.name, Canal: c.channel === "official" ? "Oficial" : "QR Code", ...counters(c) })));
  add("Templates", rep.byTemplate.map(t => ({ Template: t.template, Canal: t.channel === "official" ? "Oficial" : "QR Code", ...counters(t) })));
  const WD = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  add(
    "Horários",
    rep.heat.filter(h => h.attempted > 0).map(h => ({ "Dia da semana": WD[h.wd], Hora: `${String(h.h).padStart(2, "0")}h`, Tentados: h.attempted, Lidas: h.read, "Taxa de leitura (%)": pct(h.readRate) }))
  );
  add("Tempo até ler", rep.timeToRead.map(t => ({ Faixa: t.label, Quantidade: t.count, "%": pct(t.share) })));
  add(
    "Respostas e cliques",
    rep.engagement.map(e => ({ Tipo: SOURCE_LABEL[e.source], Envio: e.name, Alcançados: e.reached, Lidas: e.read, Responderam: e.replied, "Taxa de resposta (%)": pct(e.replyRate), Clicaram: e.clicked, "Taxa de clique (%)": pct(e.clickRate) }))
  );
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}
