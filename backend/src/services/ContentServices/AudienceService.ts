import { QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";

/**
 * Público de um conteúdo (fase 5). Filtros combinados com E:
 *  - all: todos os contatos (precisa marcar explicitamente);
 *  - tagIds: tem QUALQUER uma das tags; excludeTagIds: não tem nenhuma;
 *  - deal: negócio no funil (etapas e status opcionais);
 *  - record: registro dos sistemas (tipo, fonte, status, últimos N dias).
 * Sempre: só contatos individuais com número de WhatsApp.
 */
export interface Audience {
  all?: boolean;
  tagIds?: number[];
  excludeTagIds?: number[];
  deal?: { pipelineId?: number; stageIds?: number[]; status?: "open" | "won" | "lost" | "any" } | null;
  record?: { kind?: string; sourceKey?: string; statuses?: string; withinDays?: number } | null;
}

const ints = (v: any): number[] =>
  (Array.isArray(v) ? v : [])
    .map(x => Math.floor(Number(x)))
    .filter(n => Number.isInteger(n) && n > 0)
    .slice(0, 200);

export function sanitizeAudience(raw: any): Audience {
  const a: Audience = {};
  if (raw?.all) a.all = true;
  const tags = ints(raw?.tagIds);
  if (tags.length) a.tagIds = tags;
  const ex = ints(raw?.excludeTagIds);
  if (ex.length) a.excludeTagIds = ex;
  if (raw?.deal && Number(raw.deal.pipelineId) > 0) {
    a.deal = {
      pipelineId: Number(raw.deal.pipelineId),
      stageIds: ints(raw.deal.stageIds),
      status: ["open", "won", "lost", "any"].includes(raw.deal.status) ? raw.deal.status : "open"
    };
  }
  if (raw?.record && /^[a-z0-9_]{2,40}$/.test(String(raw.record.kind || ""))) {
    a.record = {
      kind: String(raw.record.kind),
      sourceKey: raw.record.sourceKey ? String(raw.record.sourceKey).slice(0, 40) : undefined,
      statuses: raw.record.statuses ? String(raw.record.statuses).slice(0, 300) : undefined,
      withinDays: Number(raw.record.withinDays) > 0 ? Math.min(3650, Math.floor(Number(raw.record.withinDays))) : undefined
    };
  }
  return a;
}

export const hasFilter = (a: Audience): boolean => !!(a.all || a.tagIds?.length || a.deal || a.record);

function buildQuery(companyId: number, a: Audience): { where: string; rep: Record<string, any> } {
  if (!hasFilter(a)) throw new AppError("ERR_CONTENT_AUDIENCE_REQUIRED", 400);
  const parts = [
    `c."companyId" = :companyId`,
    `c."isGroup" = false`,
    `length(regexp_replace(coalesce(c.number, ''), '\\D', '', 'g')) BETWEEN 10 AND 13`
  ];
  const rep: Record<string, any> = { companyId };
  if (a.tagIds?.length) {
    parts.push(`c.id IN (SELECT ct."contactId" FROM "ContactTags" ct WHERE ct."tagId" IN (:tagIds))`);
    rep.tagIds = a.tagIds;
  }
  if (a.excludeTagIds?.length) {
    parts.push(`c.id NOT IN (SELECT ct."contactId" FROM "ContactTags" ct WHERE ct."tagId" IN (:excludeTagIds))`);
    rep.excludeTagIds = a.excludeTagIds;
  }
  if (a.deal) {
    const d = [`d."companyId" = :companyId`, `d."pipelineId" = :pipelineId`];
    rep.pipelineId = a.deal.pipelineId;
    if (a.deal.stageIds?.length) {
      d.push(`d."stageId" IN (:stageIds)`);
      rep.stageIds = a.deal.stageIds;
    }
    if (a.deal.status && a.deal.status !== "any") {
      d.push(`d.status = :dealStatus`);
      rep.dealStatus = a.deal.status;
    }
    parts.push(`c.id IN (SELECT d."contactId" FROM "CrmDeals" d WHERE ${d.join(" AND ")})`);
  }
  if (a.record) {
    const r = [`er."companyId" = :companyId`, `er.kind = :kind`, `er."contactId" IS NOT NULL`];
    rep.kind = a.record.kind;
    if (a.record.sourceKey) {
      r.push(`s.key = :sourceKey`);
      rep.sourceKey = a.record.sourceKey;
    }
    const statuses = String(a.record.statuses || "")
      .split(",")
      .map(x => x.trim().toLowerCase())
      .filter(Boolean);
    if (statuses.length) {
      r.push(`lower(trim(er.status)) IN (:statuses)`);
      rep.statuses = statuses;
    }
    if (a.record.withinDays) {
      r.push(`er."occurredAt" >= now() - (:withinDays || ' days')::interval`);
      rep.withinDays = String(a.record.withinDays);
    }
    parts.push(
      `c.id IN (SELECT er."contactId" FROM "ExternalRecords" er JOIN "IntegrationSources" s ON s.id = er."sourceId" WHERE ${r.join(" AND ")})`
    );
  }
  return { where: parts.join(" AND "), rep };
}

export async function audienceContactIds(companyId: number, raw: any, limit = 200000): Promise<number[]> {
  const { where, rep } = buildQuery(companyId, sanitizeAudience(raw));
  const rows = (await sequelize.query(`SELECT c.id FROM "Contacts" c WHERE ${where} ORDER BY c.id LIMIT :limit`, {
    replacements: { ...rep, limit },
    type: QueryTypes.SELECT
  })) as any[];
  return rows.map(r => Number(r.id));
}

export async function previewAudience(companyId: number, raw: any) {
  const { where, rep } = buildQuery(companyId, sanitizeAudience(raw));
  const [{ total }] = (await sequelize.query(`SELECT count(*)::int AS total FROM "Contacts" c WHERE ${where}`, {
    replacements: rep,
    type: QueryTypes.SELECT
  })) as any[];
  const sample = (await sequelize.query(`SELECT c.id, c.name, c.number FROM "Contacts" c WHERE ${where} ORDER BY c."updatedAt" DESC LIMIT 8`, {
    replacements: rep,
    type: QueryTypes.SELECT
  })) as any[];
  return { total: Number(total), sample };
}
