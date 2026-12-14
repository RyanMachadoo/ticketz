import { Op, QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import Content from "../../models/Content";
import ContentCategory from "../../models/ContentCategory";
import ContentDelivery from "../../models/ContentDelivery";
import ContactOptOut from "../../models/ContactOptOut";
import Contact from "../../models/Contact";
import Whatsapp from "../../models/Whatsapp";
import Ticket from "../../models/Ticket";
import FindOrCreateTicketService from "../TicketServices/FindOrCreateTicketService";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";
import { logger } from "../../utils/logger";
import { render, nextAllowedTime, FlowVars } from "../FlowServices/flowRuntime";
import { audienceContactIds, hasFilter, previewAudience, sanitizeAudience } from "./AudienceService";
import { getContentSettings, listCategories } from "./ContentSettingsService";
import { nextOccurrence, occurrenceKey, sanitizeSchedule } from "./schedule";

/**
 * Conteúdo recorrente (fase 5). Validado com o Ryan (27/11/2026): tela de
 * conteúdos com calendário; canal escolhido por conteúdo (template oficial ou
 * conexão comum); opt-out por categoria; limite por categoria + teto geral.
 */

const DAY = 24 * 3600 * 1000;
const onlyDigits = (v: any) => String(v ?? "").replace(/\D/g, "");
const varsOf = (contact: Contact): FlowVars => ({
  contact: { name: contact.name, number: contact.number, email: contact.email },
  event: {}
});

// --------------------------------------------------------------- CRUD

async function getContent(companyId: number, id: number): Promise<Content> {
  const c = await Content.findOne({
    where: { id, companyId },
    include: [
      { model: ContentCategory, attributes: ["id", "key", "name", "isActive"] },
      { model: Whatsapp, attributes: ["id", "name", "channel"] }
    ]
  });
  if (!c) throw new AppError("ERR_CONTENT_NOT_FOUND", 404);
  return c;
}

function cleanInput(data: any) {
  const out: any = {};
  if (data.name !== undefined) {
    const name = String(data.name || "").trim();
    if (!name) throw new AppError("ERR_CONTENT_NAME_REQUIRED", 400);
    out.name = name.slice(0, 120);
  }
  if (data.categoryId !== undefined) out.categoryId = Number(data.categoryId) || null;
  if (data.channel !== undefined) out.channel = data.channel === "baileys" ? "baileys" : "official";
  if (data.whatsappId !== undefined) out.whatsappId = Number(data.whatsappId) || null;
  if (data.templateName !== undefined) out.templateName = data.templateName ? String(data.templateName).slice(0, 255) : null;
  if (data.language !== undefined) out.language = data.language ? String(data.language).slice(0, 20) : "pt_BR";
  if (data.params !== undefined) out.params = (Array.isArray(data.params) ? data.params : []).slice(0, 10).map((p: any) => String(p ?? "").slice(0, 500));
  if (data.text !== undefined) out.text = data.text ? String(data.text).slice(0, 4096) : null;
  if (data.audience !== undefined) out.audience = sanitizeAudience(data.audience);
  if (data.schedule !== undefined) out.schedule = sanitizeSchedule(data.schedule) || {};
  return out;
}

export async function listContents(companyId: number) {
  await listCategories(companyId);
  const contents = await Content.findAll({
    where: { companyId },
    include: [
      { model: ContentCategory, attributes: ["id", "key", "name"] },
      { model: Whatsapp, attributes: ["id", "name", "channel"] }
    ],
    order: [["id", "DESC"]]
  });
  const ids = contents.map(c => c.id);
  const stats = ids.length ? await statsFor(companyId, ids) : {};
  return contents.map(c => ({ ...c.toJSON(), stats: stats[c.id] || emptyStats() }));
}

export async function showContent(companyId: number, id: number) {
  const c = await getContent(companyId, id);
  return { ...c.toJSON(), stats: (await statsFor(companyId, [id]))[id] || emptyStats() };
}

export async function createContent(companyId: number, userId: number, data: any) {
  const values = cleanInput({ channel: "official", language: "pt_BR", params: [], audience: {}, schedule: {}, ...data });
  if (!values.name) throw new AppError("ERR_CONTENT_NAME_REQUIRED", 400);
  const cat = await ContentCategory.findOne({ where: { id: values.categoryId || 0, companyId } });
  if (!cat) throw new AppError("ERR_CONTENT_CATEGORY_NOT_FOUND", 400);
  const c = await Content.create({ companyId, ...values, status: "draft", createdBy: userId, updatedBy: userId } as any);
  return showContent(companyId, c.id);
}

export async function updateContent(companyId: number, userId: number, id: number, data: any) {
  const c = await getContent(companyId, id);
  if (c.status === "finished") throw new AppError("ERR_CONTENT_FINISHED", 400);
  const values = cleanInput(data || {});
  if (values.categoryId !== undefined) {
    const cat = await ContentCategory.findOne({ where: { id: values.categoryId || 0, companyId } });
    if (!cat) throw new AppError("ERR_CONTENT_CATEGORY_NOT_FOUND", 400);
  }
  c.set({ ...values, updatedBy: userId });
  if (c.status === "active") {
    // ativo: valida ANTES de gravar (não deixa um conteúdo ativo inválido) e
    // recalcula a próxima ocorrência
    await validateForActivation(c);
    c.set({ nextRunAt: nextOccurrence(c.schedule, new Date()) });
  }
  await c.save();
  return showContent(companyId, id);
}

export async function deleteContent(companyId: number, id: number): Promise<void> {
  const c = await getContent(companyId, id);
  if (c.status === "active") throw new AppError("ERR_CONTENT_ACTIVE", 400);
  await ContentDelivery.destroy({ where: { contentId: c.id } });
  await c.destroy();
}

async function validateForActivation(c: Content): Promise<void> {
  const cat = await ContentCategory.findOne({ where: { id: c.categoryId, companyId: c.companyId } });
  if (!cat || !cat.isActive) throw new AppError("ERR_CONTENT_CATEGORY_INACTIVE", 400);
  const conn = c.whatsappId ? await Whatsapp.findOne({ where: { id: c.whatsappId, companyId: c.companyId } }) : null;
  if (!conn) throw new AppError("ERR_CONTENT_CONNECTION_REQUIRED", 400);
  if (c.channel === "official") {
    if (conn.channel !== "whatsapp_oficial") throw new AppError("ERR_CONTENT_OFFICIAL_CONNECTION", 400);
    if (!c.templateName) throw new AppError("ERR_CONTENT_TEMPLATE_REQUIRED", 400);
  } else {
    if (conn.channel === "whatsapp_oficial") throw new AppError("ERR_CONTENT_BAILEYS_CONNECTION", 400);
    if (!String(c.text || "").trim()) throw new AppError("ERR_CONTENT_TEXT_REQUIRED", 400);
  }
  if (!hasFilter(sanitizeAudience(c.audience))) throw new AppError("ERR_CONTENT_AUDIENCE_REQUIRED", 400);
  const s = sanitizeSchedule(c.schedule);
  if (!s) throw new AppError("ERR_CONTENT_SCHEDULE_REQUIRED", 400);
  if (!nextOccurrence(s, new Date())) throw new AppError("ERR_CONTENT_SCHEDULE_PAST", 400);
}

export async function setStatus(companyId: number, userId: number, id: number, status: string) {
  const c = await getContent(companyId, id);
  if (status === "active") {
    if (c.status === "finished") throw new AppError("ERR_CONTENT_FINISHED", 400);
    await validateForActivation(c);
    await c.update({ status: "active", nextRunAt: nextOccurrence(c.schedule, new Date()), updatedBy: userId });
  } else if (status === "paused") {
    if (c.status !== "active") throw new AppError("ERR_CONTENT_NOT_ACTIVE", 400);
    await c.update({ status: "paused", updatedBy: userId });
  } else throw new AppError("ERR_CONTENT_INVALID_STATUS", 400);
  return showContent(companyId, id);
}

export const preview = (companyId: number, audience: any) => previewAudience(companyId, audience);

// --------------------------------------------------------------- envio

const isTransient = (err: any): boolean => {
  const st = Number(err?.response?.status || err?.statusCode || 0);
  return !st || st === 429 || st >= 500;
};

async function sendOne(content: Content, contact: Contact): Promise<string | null> {
  const conn = content.whatsappId ? await Whatsapp.findOne({ where: { id: content.whatsappId, companyId: content.companyId } }) : null;
  if (!conn) throw Object.assign(new Error("conexão não encontrada"), { response: { status: 400 } });
  const vars = varsOf(contact);
  if (content.channel === "official") {
    if (conn.channel !== "whatsapp_oficial") throw Object.assign(new Error("conteúdo oficial exige conexão oficial"), { response: { status: 400 } });
    // eslint-disable-next-line global-require
    const { deliverTemplate } = require("../FlowServices/FlowEngine");
    const params = (content.params || []).map(p => render(p, vars));
    const res = await deliverTemplate(content.companyId, contact, conn, content.templateName, content.language || "pt_BR", params, `content-${content.id}`);
    return res.wamid;
  }
  if (conn.channel === "whatsapp_oficial") throw Object.assign(new Error("texto livre exige conexão comum"), { response: { status: 400 } });
  // Pela conversa (como os fluxos): a mensagem fica no histórico do contato e
  // o entregue/lido do WhatsApp é registrado (relatórios de entrega).
  const { ticket, justCreated } = await FindOrCreateTicketService(contact, conn.id, content.companyId, {
    incrementUnread: false
  });
  const full = await Ticket.findByPk(ticket.id, { include: ["contact", "whatsapp"] });
  const sent: any = await SendWhatsAppMessage({ body: render(content.text, vars), ticket: full || ticket });
  if (justCreated) await ticket.update({ status: "closed", unreadMessages: 0 });
  return sent?.key?.id || null;
}

/** Já recebeu demais? (por categoria e teto geral; testes não contam) */
async function overLimit(d: ContentDelivery, cat: ContentCategory, settings: any): Promise<string | null> {
  const now = Date.now();
  if (cat.limitCount) {
    const n = await ContentDelivery.count({
      where: { companyId: d.companyId, contactId: d.contactId, categoryId: cat.id, status: "sent", isTest: false, sentAt: { [Op.gte]: new Date(now - cat.limitDays * DAY) } }
    });
    if (n >= cat.limitCount) return `limite da categoria (${cat.limitCount} a cada ${cat.limitDays} dias)`;
  }
  if (settings.globalLimitCount) {
    const n = await ContentDelivery.count({
      where: { companyId: d.companyId, contactId: d.contactId, status: "sent", isTest: false, sentAt: { [Op.gte]: new Date(now - settings.globalLimitDays * DAY) } }
    });
    if (n >= settings.globalLimitCount) return `teto geral (${settings.globalLimitCount} a cada ${settings.globalLimitDays} dias)`;
  }
  return null;
}

async function processDelivery(d: ContentDelivery, settings: any): Promise<void> {
  const [claimed] = await ContentDelivery.update(
    { status: "sending" },
    { where: { id: d.id, status: "pending" } }
  );
  if (!claimed) return;
  const content = await Content.findByPk(d.contentId);
  const cat = await ContentCategory.findByPk(d.categoryId);
  const contact = await Contact.findByPk(d.contactId);
  const finish = (patch: any) => ContentDelivery.update(patch, { where: { id: d.id } });
  if (!content || !cat || !contact) return void (await finish({ status: "skipped_invalid", error: "conteúdo, categoria ou contato removido" }));
  if (!cat.isActive) return void (await finish({ status: "skipped_invalid", error: "categoria desativada" }));
  if (onlyDigits(contact.number).length < 10) return void (await finish({ status: "skipped_invalid", error: "contato sem número válido" }));
  if (await ContactOptOut.findOne({ where: { contactId: contact.id, categoryId: cat.id } })) {
    return void (await finish({ status: "skipped_optout" }));
  }
  const limit = await overLimit(d, cat, settings);
  if (limit) return void (await finish({ status: "skipped_limit", error: limit }));
  try {
    const wamid = await sendOne(content, contact);
    await finish({ status: "sent", sentAt: new Date(), wamid, error: null });
  } catch (err: any) {
    const message = err?.response?.data?.error?.message || err?.message || "erro";
    const attempts = (d.attempts || 0) + 1;
    if (isTransient(err) && attempts < 3) {
      await finish({ status: "pending", attempts, error: message, scheduledAt: new Date(Date.now() + attempts * 2 * 60 * 1000) });
    } else {
      await finish({ status: "failed", attempts, error: message });
    }
    logger.warn(`[Conteúdos] envio ${d.id} (conteúdo ${d.contentId}) falhou: ${message}`);
  }
}

/** Gera os envios de uma ocorrência (trava pela nextRunAt). */
async function materialize(content: Content, now: Date): Promise<number> {
  const runAt = content.nextRunAt;
  const next = nextOccurrence(content.schedule, runAt);
  const [claimed] = await Content.update(
    { nextRunAt: next, lastRunAt: runAt, ...(next ? {} : { status: "finished" }) },
    { where: { id: content.id, status: "active", nextRunAt: runAt } }
  );
  if (!claimed) return 0;
  let ids: number[] = [];
  try {
    ids = await audienceContactIds(content.companyId, content.audience);
  } catch (err: any) {
    logger.warn(`[Conteúdos] público do conteúdo ${content.id}: ${err?.message}`);
    return 0;
  }
  const occurrence = occurrenceKey(runAt);
  for (let i = 0; i < ids.length; i += 1000) {
    // eslint-disable-next-line no-await-in-loop
    await ContentDelivery.bulkCreate(
      ids.slice(i, i + 1000).map(contactId => ({
        companyId: content.companyId,
        contentId: content.id,
        categoryId: content.categoryId,
        occurrence,
        contactId,
        status: "pending",
        scheduledAt: now
      })) as any,
      { ignoreDuplicates: true }
    );
  }
  logger.info(`[Conteúdos] "${content.name}" ocorrência ${occurrence}: ${ids.length} envio(s) na fila`);
  return ids.length;
}

/** Worker (a cada minuto): gera ocorrências vencidas e envia a fila. */
export async function processContents(): Promise<void> {
  const now = new Date();
  const due = await Content.findAll({ where: { status: "active", nextRunAt: { [Op.lte]: now } } });
  for (const c of due) {
    // eslint-disable-next-line no-await-in-loop
    await materialize(c, now);
  }
  // envios vencidos de conteúdos ativos ou já encerrados (pausado segura a fila)
  const companies = (await sequelize.query(
    `SELECT DISTINCT d."companyId" FROM "ContentDeliveries" d JOIN "Contents" c ON c.id = d."contentId"
      WHERE d.status = 'pending' AND d."scheduledAt" <= now() AND c.status IN ('active','finished')`,
    { type: QueryTypes.SELECT }
  )) as any[];
  for (const { companyId } of companies) {
    // eslint-disable-next-line no-await-in-loop
    const settings = await getContentSettings(companyId);
    const allowed = nextAllowedTime(new Date(), settings.sendWindow);
    if (allowed.getTime() - Date.now() > 1000) {
      // fora do horário: reagenda a fila da empresa para a próxima janela
      // eslint-disable-next-line no-await-in-loop
      await ContentDelivery.update(
        { scheduledAt: allowed },
        { where: { companyId, status: "pending", scheduledAt: { [Op.lte]: new Date() } } }
      );
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    const batch = await ContentDelivery.findAll({
      where: { companyId, status: "pending", scheduledAt: { [Op.lte]: new Date() } },
      include: [{ model: Content, attributes: ["id"], where: { status: { [Op.in]: ["active", "finished"] } } }],
      order: [["scheduledAt", "ASC"], ["id", "ASC"]],
      limit: settings.sendPerMinute
    });
    for (const d of batch) {
      // eslint-disable-next-line no-await-in-loop
      await processDelivery(d, settings);
    }
  }
  // "sending" preso (queda no meio): volta para a fila depois de 10 min
  await ContentDelivery.update(
    { status: "pending" },
    { where: { status: "sending", updatedAt: { [Op.lt]: new Date(Date.now() - 10 * 60 * 1000) } } }
  );
}

/** Envio de teste para um número (ignora limite, opt-out e horário). */
export async function sendTest(companyId: number, id: number, number: string) {
  const c = await getContent(companyId, id);
  if (onlyDigits(number).length < 10) throw new AppError("ERR_CONTENT_TEST_NUMBER", 400);
  // eslint-disable-next-line global-require
  const { findOrCreateContactByNumber } = require("../FlowServices/FlowService");
  const contact: Contact = await findOrCreateContactByNumber(companyId, number);
  const delivery = await ContentDelivery.create({
    companyId,
    contentId: c.id,
    categoryId: c.categoryId,
    occurrence: `teste-${Date.now()}`,
    contactId: contact.id,
    status: "sending",
    scheduledAt: new Date(),
    isTest: true
  } as any);
  try {
    const wamid = await sendOne(c, contact);
    await delivery.update({ status: "sent", sentAt: new Date(), wamid });
    return { ok: true, contactId: contact.id, wamid };
  } catch (err: any) {
    const message = err?.response?.data?.error?.message || err?.message || "erro";
    await delivery.update({ status: "failed", error: message });
    throw new AppError(`ERR_CONTENT_TEST_FAILED: ${message}`, 400);
  }
}

// --------------------------------------------------------------- números

const emptyStats = () => ({
  queued: 0,
  sent: 0,
  delivered: 0,
  read: 0,
  failed: 0,
  skippedOptOut: 0,
  skippedLimit: 0,
  skippedInvalid: 0,
  optOuts: 0,
  lastOccurrence: null as string | null
});

async function statsFor(companyId: number, ids: number[]): Promise<Record<number, ReturnType<typeof emptyStats>>> {
  const rows = (await sequelize.query(
    `SELECT d."contentId" AS id, d.status, count(*)::int AS n,
            sum(CASE WHEN m.ack >= 2 THEN 1 ELSE 0 END)::int AS delivered,
            sum(CASE WHEN m.ack >= 3 THEN 1 ELSE 0 END)::int AS read,
            max(CASE WHEN d.occurrence NOT LIKE 'teste-%' THEN d.occurrence END) AS last
       FROM "ContentDeliveries" d
       LEFT JOIN "Messages" m ON m.id = d.wamid
      WHERE d."companyId" = :companyId AND d."contentId" IN (:ids) AND d."isTest" = false
      GROUP BY d."contentId", d.status`,
    { replacements: { companyId, ids }, type: QueryTypes.SELECT }
  )) as any[];
  const opt = (await sequelize.query(
    `SELECT "contentId" AS id, count(*)::int AS n FROM "ContactOptOuts" WHERE "companyId" = :companyId AND "contentId" IN (:ids) GROUP BY "contentId"`,
    { replacements: { companyId, ids }, type: QueryTypes.SELECT }
  )) as any[];
  const out: Record<number, any> = {};
  rows.forEach(r => {
    const s = out[r.id] || (out[r.id] = emptyStats());
    if (r.status === "pending" || r.status === "sending") s.queued += r.n;
    else if (r.status === "sent") {
      s.sent += r.n;
      s.delivered += r.delivered;
      s.read += r.read;
    } else if (r.status === "failed") s.failed += r.n;
    else if (r.status === "skipped_optout") s.skippedOptOut += r.n;
    else if (r.status === "skipped_limit") s.skippedLimit += r.n;
    else s.skippedInvalid += r.n;
    if (r.last && (!s.lastOccurrence || r.last > s.lastOccurrence)) s.lastOccurrence = r.last;
  });
  opt.forEach(o => {
    const s = out[o.id] || (out[o.id] = emptyStats());
    s.optOuts = o.n;
  });
  return out;
}

/** Envios de um conteúdo (lista para a tela de detalhes). */
export async function listDeliveries(companyId: number, id: number, page = 1) {
  await getContent(companyId, id);
  const limit = 50;
  const { rows, count } = await ContentDelivery.findAndCountAll({
    where: { companyId, contentId: id },
    include: [{ model: Contact, attributes: ["id", "name", "number"] }],
    order: [["id", "DESC"]],
    limit,
    offset: (Math.max(1, page) - 1) * limit
  });
  return { deliveries: rows, count, hasMore: count > page * limit };
}
