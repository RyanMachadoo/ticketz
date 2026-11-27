import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import ExternalRecord from "../../models/ExternalRecord";
import IntegrationSource from "../../models/IntegrationSource";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import { normalizeDocument, onlyDigits } from "./document";

/**
 * Registros dos sistemas (fase 4). O API interno do Ryan ENVIA; o ticketz
 * guarda, mostra na visão 360 do contato, usa no bloco "Consultar sistema" e,
 * quando o registro traz "evento", dispara os fluxos (validado 27/11/2026).
 */

export const MAX_BATCH = 500;
const KIND_RE = /^[a-z0-9_]{2,40}$/;
const KIND_ALIASES: Record<string, string> = {
  vehicle: "veiculo",
  veiculos: "veiculo",
  sale: "venda",
  vendas: "venda",
  service_order: "os",
  ordem_servico: "os",
  ordem_de_servico: "os",
  quota: "cota",
  cotas: "cota",
  rental: "locacao",
  locacoes: "locacao"
};
export const KNOWN_KINDS = ["veiculo", "venda", "os", "cota", "locacao"];

const stripAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

export function normalizeKind(raw: any): string | null {
  const k = stripAccents(String(raw || "").trim().toLowerCase()).replace(/[\s.-]+/g, "_");
  const v = KIND_ALIASES[k] || k;
  return KIND_RE.test(v) ? v : null;
}

/** ISO 8601 ou dd/mm/aaaa [hh:mm] (horário de Brasília). */
export function parseDate(raw: any): Date | null {
  if (raw === undefined || raw === null || raw === "") return null;
  const s = String(raw).trim();
  const br = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  const d = br
    ? new Date(`${br[3]}-${br[2]}-${br[1]}T${br[4] || "00"}:${br[5] || "00"}:${br[6] || "00"}-03:00`)
    : /^\d{4}-\d{2}-\d{2}$/.test(s)
      ? new Date(`${s}T00:00:00-03:00`)
      : new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** 1234.5 | "1234.50" | "1.234,50" | "R$ 1.234,50" */
export function parseAmount(raw: any): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? Math.round(raw * 100) / 100 : null;
  let s = String(raw).replace(/[^\d,.-]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

const str = (v: any, max: number): string | null => {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s.slice(0, max) : null;
};

function normalizeFields(raw: any): { label: string; value: string }[] {
  let list: { label: any; value: any }[] = [];
  if (Array.isArray(raw)) list = raw.filter(x => x && typeof x === "object").map(x => ({ label: x.label ?? x.nome, value: x.value ?? x.valor }));
  else if (raw && typeof raw === "object") list = Object.entries(raw).map(([label, value]) => ({ label, value }));
  return list
    .filter(f => str(f.label, 60) && f.value !== undefined && f.value !== null && String(f.value) !== "")
    .slice(0, 30)
    .map(f => ({
      label: str(f.label, 60) as string,
      value: typeof f.value === "object" ? JSON.stringify(f.value).slice(0, 500) : String(f.value).slice(0, 500)
    }));
}

const emit = (companyId: number, contactIds: number[]) => {
  if (!contactIds.length) return;
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit("contactRecords", { contactIds: Array.from(new Set(contactIds)) });
  } catch (e) {
    // socket é best-effort
  }
};

/** Liga ao contato os registros que chegaram só com esse CPF/CNPJ. */
async function linkOrphans(companyId: number, document: string, contactId: number): Promise<number> {
  const [n] = await ExternalRecord.update(
    { contactId },
    { where: { companyId, document, contactId: { [Op.is]: null } } as any }
  );
  return n;
}

export interface ResolvedContact {
  contact: Contact | null;
  warnings: string[];
}

/**
 * Cliente: CPF/CNPJ tem prioridade; senão o telefone (com/sem 55 e 9º
 * dígito), criando o contato se não existir. Guarda o CPF/CNPJ no contato
 * quando ele ainda não tem.
 */
export async function resolveContact(
  companyId: number,
  p: { documento?: any; numero?: any; nome?: any }
): Promise<ResolvedContact & { document: string | null; phone: string | null }> {
  const warnings: string[] = [];
  const rawDoc = onlyDigits(p.documento);
  const document = normalizeDocument(p.documento);
  if (rawDoc && !document) warnings.push("CPF/CNPJ inválido (ignorado)");
  const phone = onlyDigits(p.numero) || null;
  let contact: Contact | null = null;
  if (document) {
    contact = await Contact.findOne({ where: { companyId, document, isGroup: false }, order: [["id", "ASC"]] });
  }
  if (!contact && phone && phone.length >= 10) {
    // eslint-disable-next-line global-require
    const { findOrCreateContactByNumber } = require("../FlowServices/FlowService");
    try {
      contact = await findOrCreateContactByNumber(companyId, phone, str(p.nome, 120) || undefined);
    } catch (e: any) {
      warnings.push(`telefone não usado: ${e?.message || e}`);
    }
  } else if (!contact && phone) {
    warnings.push("telefone curto demais (ignorado)");
  }
  if (contact && document) {
    if (!contact.document) {
      await contact.update({ document });
      await linkOrphans(companyId, document, contact.id);
    } else if (contact.document !== document) {
      warnings.push("o contato do telefone já tem outro CPF/CNPJ; mantido o do contato");
    }
  }
  return { contact, document, phone, warnings };
}

export interface RecordInput {
  tipo?: any;
  id?: any;
  numero?: any;
  documento?: any;
  nome?: any;
  titulo?: any;
  subtitulo?: any;
  status?: any;
  data?: any;
  valor?: any;
  campos?: any;
  dados?: any;
  link?: any;
  evento?: any;
  dataEvento?: any;
  chaveEvento?: any;
}

/** Recebe registros em lote: cria/atualiza e dispara eventos. */
export async function upsertRecords(source: IntegrationSource, list: RecordInput[]) {
  if (!Array.isArray(list) || !list.length) throw new AppError("envie \"registros\": [ ... ] com pelo menos 1 item", 400);
  if (list.length > MAX_BATCH) throw new AppError(`no máximo ${MAX_BATCH} registros por envio`, 400);
  const companyId = source.companyId;
  const results: any[] = [];
  const errors: any[] = [];
  const touched: number[] = [];
  let events = 0;

  for (let i = 0; i < list.length; i += 1) {
    const r = list[i] || {};
    const kind = normalizeKind(r.tipo);
    const externalId = str(r.id, 120);
    const title = str(r.titulo, 255);
    const problems: string[] = [];
    if (!kind) problems.push("tipo inválido (letras minúsculas, números e _; ex.: os, venda, cota)");
    if (!externalId) problems.push("id obrigatório");
    if (!title) problems.push("titulo obrigatório");
    if (r.dados !== undefined && (typeof r.dados !== "object" || Array.isArray(r.dados))) problems.push("dados deve ser um objeto");
    if (r.dados && JSON.stringify(r.dados).length > 20000) problems.push("dados maior que 20 KB");
    const link = str(r.link, 1000);
    if (link && !/^https?:\/\//i.test(link)) problems.push("link deve começar com http(s)://");
    const evento = r.evento ? str(r.evento, 60) : null;
    if (evento && !/^[a-z0-9_.-]{2,60}$/i.test(evento)) problems.push("evento inválido (ex.: os_encerrada)");
    if (!normalizeDocument(r.documento) && onlyDigits(r.numero).length < 10) {
      problems.push("envie numero (com DDD) ou documento (CPF/CNPJ válido)");
    }
    if (problems.length) {
      errors.push({ indice: i, tipo: r.tipo ?? null, id: r.id ?? null, erros: problems });
      continue;
    }
    try {
      // eslint-disable-next-line no-await-in-loop
      const who = await resolveContact(companyId, r);
      const values: any = {
        companyId,
        sourceId: source.id,
        kind,
        externalId,
        contactId: who.contact?.id || null,
        document: who.document,
        phone: who.phone,
        title,
        subtitle: str(r.subtitulo, 255),
        status: str(r.status, 80),
        occurredAt: parseDate(r.data),
        amount: parseAmount(r.valor),
        fields: normalizeFields(r.campos),
        data: r.dados || {},
        url: link
      };
      // eslint-disable-next-line no-await-in-loop
      const existing = await ExternalRecord.findOne({ where: { sourceId: source.id, kind, externalId } });
      let action = "criado";
      if (existing) {
        const sig = (o: any) =>
          JSON.stringify([
            o.contactId, o.document, o.phone, o.title, o.subtitle, o.status,
            o.occurredAt ? new Date(o.occurredAt).toISOString() : null,
            o.amount === null || o.amount === undefined ? null : Number(o.amount),
            o.fields, o.data, o.url
          ]);
        // telefone/CPF ausentes no envio não apagam o vínculo já feito
        if (!values.contactId && existing.contactId) values.contactId = existing.contactId;
        if (!values.document && existing.document) values.document = existing.document;
        if (!values.phone && existing.phone) values.phone = existing.phone;
        if (sig(existing.toJSON()) === sig(values)) action = "sem_alteracao";
        else {
          action = "atualizado";
          // eslint-disable-next-line no-await-in-loop
          await existing.update(values);
        }
      } else {
        // eslint-disable-next-line no-await-in-loop
        await ExternalRecord.create(values);
      }
      if (values.contactId) touched.push(values.contactId);

      const result: any = {
        tipo: kind,
        id: externalId,
        acao: action,
        contatoId: values.contactId,
        avisos: who.warnings.length ? who.warnings : undefined
      };

      if (evento) {
        if (!who.contact && !values.contactId) {
          result.fluxos = { iniciados: [], ignorados: [{ motivo: "sem contato (envie numero ou documento já conhecido)" }] };
        } else {
          const contact = who.contact || (await Contact.findByPk(values.contactId));
          const chave = str(r.chaveEvento, 80);
          // eslint-disable-next-line global-require
          const { triggerApiEvent } = require("../FlowServices/FlowEngine");
          // eslint-disable-next-line no-await-in-loop
          const fired = await triggerApiEvent(companyId, evento, contact, {
            // mesma fonte+registro+evento nunca dispara o mesmo fluxo 2x
            reference: [source.key, kind, externalId, evento, chave].filter(Boolean).join(":").slice(0, 180),
            eventAt: parseDate(r.dataEvento) || values.occurredAt || new Date(),
            payload: {
              ...(r.dados || {}),
              ...Object.fromEntries(values.fields.map((f: any) => [f.label, f.value])),
              fonte: source.key,
              tipo: kind,
              id: externalId,
              titulo: title,
              subtitulo: values.subtitle,
              status: values.status,
              valor: values.amount,
              link: values.url
            }
          });
          events += 1;
          result.fluxos = {
            iniciados: fired.started,
            ignorados: fired.skipped
          };
        }
      }
      results.push(result);
    } catch (e: any) {
      logger.warn(`[Conectores] ${source.key} registro ${kind}/${externalId}: ${e?.message || e}`);
      errors.push({ indice: i, tipo: kind, id: externalId, erros: [e?.message || "erro ao gravar"] });
    }
  }

  const now = new Date();
  await source.update({ lastSeenAt: now, lastRecordAt: now, ...(events ? { lastEventAt: now } : {}) });
  emit(companyId, touched);
  return {
    recebidos: list.length,
    gravados: results.length,
    erros: errors,
    resultados: results
  };
}

/** Remove registros (ex.: O.S cancelada/excluída no sistema). */
export async function removeRecords(source: IntegrationSource, list: { tipo?: any; id?: any }[]) {
  if (!Array.isArray(list) || !list.length) throw new AppError("envie \"registros\": [{ tipo, id }]", 400);
  if (list.length > MAX_BATCH) throw new AppError(`no máximo ${MAX_BATCH} registros por envio`, 400);
  let removed = 0;
  const touched: number[] = [];
  for (const r of list) {
    const kind = normalizeKind(r?.tipo);
    const externalId = str(r?.id, 120);
    if (!kind || !externalId) continue;
    // eslint-disable-next-line no-await-in-loop
    const rec = await ExternalRecord.findOne({ where: { sourceId: source.id, kind, externalId } });
    if (rec) {
      if (rec.contactId) touched.push(rec.contactId);
      // eslint-disable-next-line no-await-in-loop
      await rec.destroy();
      removed += 1;
    }
  }
  await source.update({ lastSeenAt: new Date() });
  emit(source.companyId, touched);
  return { recebidos: list.length, removidos: removed };
}

/** Evento sem registro (ex.: aniversário, NPS) vindo de uma fonte. */
export async function sourceEvent(source: IntegrationSource, body: any) {
  const evento = str(body?.evento || body?.tipo, 60);
  if (!evento || !/^[a-z0-9_.-]{2,60}$/i.test(evento)) throw new AppError("evento obrigatório (ex.: os_encerrada)", 400);
  const who = await resolveContact(source.companyId, body || {});
  if (!who.contact) throw new AppError("cliente não encontrado: envie numero (ou documento já conhecido)", 400);
  const eventAt = body?.dataEvento ? parseDate(body.dataEvento) : new Date();
  if (!eventAt) throw new AppError("dataEvento inválida (ISO 8601 ou dd/mm/aaaa)", 400);
  const ref = str(body?.externalRef, 120);
  // eslint-disable-next-line global-require
  const { triggerApiEvent } = require("../FlowServices/FlowEngine");
  const fired = await triggerApiEvent(source.companyId, evento, who.contact, {
    reference: ref ? `${source.key}:${ref}`.slice(0, 180) : null,
    eventAt,
    payload: { ...(body?.dados || {}), fonte: source.key }
  });
  await source.update({ lastSeenAt: new Date(), lastEventAt: new Date() });
  return {
    evento,
    contatoId: who.contact.id,
    avisos: who.warnings.length ? who.warnings : undefined,
    iniciados: fired.started,
    ignorados: fired.skipped
  };
}

// ------------------------------------------------------------ visão 360

export async function contactRecords(companyId: number, contactId: number) {
  const contact = await Contact.findOne({ where: { id: contactId, companyId } });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const records = await ExternalRecord.findAll({
    where: { companyId, contactId },
    include: [{ model: IntegrationSource, attributes: ["id", "key", "name"] }],
    order: [
      ["occurredAt", "DESC NULLS LAST"],
      ["updatedAt", "DESC"]
    ],
    limit: 300
  });
  return {
    contactId,
    document: contact.document || null,
    records: records.map(r => ({
      id: r.id,
      source: r.source ? { key: r.source.key, name: r.source.name } : null,
      kind: r.kind,
      externalId: r.externalId,
      title: r.title,
      subtitle: r.subtitle,
      status: r.status,
      occurredAt: r.occurredAt,
      amount: r.amount === null ? null : Number(r.amount),
      fields: r.fields || [],
      url: r.url,
      updatedAt: r.updatedAt
    }))
  };
}

/** CPF/CNPJ do contato pela tela; liga os registros que só tinham o documento. */
export async function setContactDocument(companyId: number, contactId: number, raw: any) {
  const contact = await Contact.findOne({ where: { id: contactId, companyId } });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const empty = !onlyDigits(raw);
  const document = empty ? null : normalizeDocument(raw);
  if (!empty && !document) throw new AppError("ERR_INVALID_DOCUMENT", 400);
  if (document) {
    const other = await Contact.findOne({
      where: { companyId, document, id: { [Op.ne]: contact.id }, isGroup: false }
    });
    if (other) throw new AppError("ERR_DOCUMENT_IN_USE", 400);
  }
  await contact.update({ document });
  const linked = document ? await linkOrphans(companyId, document, contact.id) : 0;
  emit(companyId, [contact.id]);
  return { contactId: contact.id, document, linked };
}
