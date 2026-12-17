import crypto from "crypto";
import AppError from "../../errors/AppError";
import ApiToken from "../../models/ApiToken";
import { hashToken } from "./SourceService";

/**
 * Tokens de API por empresa e por finalidade (17/12/2026, validado com o
 * Ryan). Convivem com os tokens antigos (AUTOMATION_API_TOKEN, apiToken das
 * configurações e token da conexão), que continuam funcionando.
 */

export const API_SCOPES = ["flows", "contacts", "messages"] as const;
export type ApiScope = (typeof API_SCOPES)[number];

const serialize = (t: ApiToken) => ({
  id: t.id,
  name: t.name,
  scopes: t.scopes || [],
  tokenHint: t.tokenHint,
  isActive: t.isActive,
  lastUsedAt: t.lastUsedAt,
  createdAt: t.createdAt
});

const cleanScopes = (raw: any): ApiScope[] => {
  const list = (Array.isArray(raw) ? raw : []).filter((s: any) =>
    (API_SCOPES as readonly string[]).includes(s)
  );
  return Array.from(new Set(list)) as ApiScope[];
};

const cleanName = (raw: any): string => {
  const name = String(raw || "")
    .trim()
    .slice(0, 80);
  if (!name) throw new AppError("ERR_API_TOKEN_NAME_REQUIRED", 400);
  return name;
};

export const listApiTokens = async (companyId: number) => {
  const rows = await ApiToken.findAll({
    where: { companyId },
    order: [["createdAt", "DESC"]]
  });
  return rows.map(serialize);
};

/** Cria e devolve o token em texto UMA única vez. */
export const createApiToken = async (
  companyId: number,
  userId: number,
  body: any
) => {
  const name = cleanName(body?.name);
  const scopes = cleanScopes(body?.scopes);
  if (!scopes.length) throw new AppError("ERR_API_TOKEN_SCOPE_REQUIRED", 400);
  const token = `api_${crypto.randomBytes(24).toString("hex")}`;
  const row = await ApiToken.create({
    companyId,
    name,
    scopes,
    tokenHash: hashToken(token),
    tokenHint: token.slice(-4),
    isActive: true,
    createdBy: userId
  } as any);
  return { ...serialize(row), token };
};

const findOwn = async (companyId: number, id: number) => {
  const row = await ApiToken.findOne({ where: { id, companyId } });
  if (!row) throw new AppError("ERR_API_TOKEN_NOT_FOUND", 404);
  return row;
};

export const updateApiToken = async (
  companyId: number,
  id: number,
  body: any
) => {
  const row = await findOwn(companyId, id);
  const patch: any = {};
  if (body?.name !== undefined) patch.name = cleanName(body.name);
  if (body?.scopes !== undefined) {
    const scopes = cleanScopes(body.scopes);
    if (!scopes.length) throw new AppError("ERR_API_TOKEN_SCOPE_REQUIRED", 400);
    patch.scopes = scopes;
  }
  if (body?.isActive !== undefined) patch.isActive = !!body.isActive;
  await row.update(patch);
  return serialize(row);
};

export const deleteApiToken = async (companyId: number, id: number) => {
  const row = await findOwn(companyId, id);
  await row.destroy();
};

/**
 * Acha um token ativo com a finalidade pedida. Nunca lança: devolve null
 * quando não é um token novo (os middlewares então tentam o formato antigo).
 */
export const findApiToken = async (
  rawToken: string,
  scope: ApiScope
): Promise<ApiToken | null> => {
  const token = String(rawToken || "").trim();
  if (!token.startsWith("api_")) return null;
  try {
    const row = await ApiToken.findOne({
      where: { tokenHash: hashToken(token) }
    });
    if (!row || !row.isActive || !(row.scopes || []).includes(scope))
      return null;
    // marca o uso sem atrasar a requisição
    row.update({ lastUsedAt: new Date() }).catch(() => null);
    return row;
  } catch {
    return null;
  }
};
