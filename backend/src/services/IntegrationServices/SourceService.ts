import crypto from "crypto";
import { fn, col } from "sequelize";
import AppError from "../../errors/AppError";
import IntegrationSource from "../../models/IntegrationSource";
import ExternalRecord from "../../models/ExternalRecord";

/**
 * Fontes de dados (fase 4). Um token por fonte, validado com o Ryan
 * (27/11/2026). O token só é mostrado ao gerar; guardamos o sha256.
 */

export const DEFAULT_SOURCES = [
  { key: "bravos", name: "Bravos (oficina e vendas)", description: "Linx DMS / Bravos: veículos, vendas, O.S." },
  { key: "newcon", name: "Newcon (consórcio)", description: "Cotas, contemplações, parcelas." },
  { key: "locadora", name: "Locadora (Bravos)", description: "Reservas e contratos de locação." }
];

const KEY_RE = /^[a-z0-9_-]{2,40}$/;

export const hashToken = (token: string): string =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

export async function ensureDefaultSources(companyId: number): Promise<void> {
  const count = await IntegrationSource.count({ where: { companyId } });
  if (count) return;
  for (const s of DEFAULT_SOURCES) {
    // eslint-disable-next-line no-await-in-loop
    await IntegrationSource.findOrCreate({
      where: { companyId, key: s.key },
      defaults: { companyId, ...s, isActive: true } as any
    });
  }
}

const publicView = (s: IntegrationSource, records = 0) => ({
  id: s.id,
  key: s.key,
  name: s.name,
  description: s.description,
  isActive: s.isActive,
  hasToken: !!s.tokenHash,
  tokenHint: s.tokenHint,
  tokenCreatedAt: s.tokenCreatedAt,
  lastSeenAt: s.lastSeenAt,
  lastRecordAt: s.lastRecordAt,
  lastEventAt: s.lastEventAt,
  records,
  createdAt: s.createdAt
});

export async function listSources(companyId: number) {
  await ensureDefaultSources(companyId);
  const sources = await IntegrationSource.findAll({ where: { companyId }, order: [["id", "ASC"]] });
  const counts = (await ExternalRecord.findAll({
    where: { companyId },
    attributes: ["sourceId", [fn("COUNT", col("id")), "total"]],
    group: ["sourceId"],
    raw: true
  })) as any[];
  return sources.map(s => publicView(s, Number(counts.find(c => c.sourceId === s.id)?.total || 0)));
}

async function getSource(companyId: number, id: number): Promise<IntegrationSource> {
  const s = await IntegrationSource.findOne({ where: { id, companyId } });
  if (!s) throw new AppError("ERR_SOURCE_NOT_FOUND", 404);
  return s;
}

export async function createSource(companyId: number, data: any) {
  const key = String(data?.key || "").trim().toLowerCase();
  const name = String(data?.name || "").trim();
  if (!KEY_RE.test(key)) throw new AppError("ERR_SOURCE_INVALID_KEY", 400);
  if (!name) throw new AppError("ERR_SOURCE_NAME_REQUIRED", 400);
  if (await IntegrationSource.findOne({ where: { companyId, key } })) {
    throw new AppError("ERR_SOURCE_KEY_IN_USE", 400);
  }
  const s = await IntegrationSource.create({
    companyId,
    key,
    name,
    description: data?.description || null,
    isActive: true
  } as any);
  return publicView(s);
}

export async function updateSource(companyId: number, id: number, data: any) {
  const s = await getSource(companyId, id);
  const patch: any = {};
  if (data?.name !== undefined) {
    const name = String(data.name || "").trim();
    if (!name) throw new AppError("ERR_SOURCE_NAME_REQUIRED", 400);
    patch.name = name;
  }
  if (data?.description !== undefined) patch.description = data.description || null;
  if (data?.isActive !== undefined) patch.isActive = !!data.isActive;
  await s.update(patch);
  return publicView(s);
}

/** Gera (ou troca) o token. O anterior para de funcionar na hora. */
export async function generateToken(companyId: number, id: number) {
  const s = await getSource(companyId, id);
  const token = `tkz_${s.key}_${crypto.randomBytes(24).toString("hex")}`;
  await s.update({ tokenHash: hashToken(token), tokenHint: token.slice(-4), tokenCreatedAt: new Date() });
  return { token, source: publicView(s) };
}

export async function revokeToken(companyId: number, id: number) {
  const s = await getSource(companyId, id);
  await s.update({ tokenHash: null, tokenHint: null, tokenCreatedAt: null });
  return publicView(s);
}

/** Exclui a fonte e TODOS os registros dela (pede fonte desativada). */
export async function deleteSource(companyId: number, id: number): Promise<void> {
  const s = await getSource(companyId, id);
  if (s.isActive) throw new AppError("ERR_SOURCE_ACTIVE", 400);
  await ExternalRecord.destroy({ where: { sourceId: s.id } });
  await s.destroy();
}

export async function findSourceByToken(token: string): Promise<IntegrationSource | null> {
  if (!token || token.length < 20) return null;
  return IntegrationSource.findOne({ where: { tokenHash: hashToken(token) } });
}
