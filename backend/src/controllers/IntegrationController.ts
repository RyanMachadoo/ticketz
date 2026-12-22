import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import IntegrationSource from "../models/IntegrationSource";
import * as Sources from "../services/IntegrationServices/SourceService";
import * as Records from "../services/IntegrationServices/RecordService";

/**
 * Conectores (fase 4). Validado com o Ryan (27/11/2026):
 *  - API (token da fonte): o API interno envia registros e eventos;
 *  - tela: só admin cadastra fontes e gera tokens;
 *  - visão 360: todos os usuários veem tudo; qualquer usuário pode informar
 *    o CPF/CNPJ do contato.
 */
const ensureAdmin = (req: Request): void => {
  if (!isAllowed(req)) throw new AppError("ERR_NO_PERMISSION", 403);
};
const id = (v: any): number => {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new AppError("ERR_INVALID_ID", 400);
  return n;
};
const src = (req: Request): IntegrationSource => (req as any).integrationSource;

// ---------- API das fontes (token)

export const ping = async (req: Request, res: Response): Promise<Response> => {
  const s = src(req);
  await s.update({ lastSeenAt: new Date() });
  return res.status(200).json({ ok: true, fonte: s.key, nome: s.name });
};

export const pushRecords = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Records.upsertRecords(src(req), req.body?.registros));

export const removeRecords = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Records.removeRecords(src(req), req.body?.registros));

export const pushEvent = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Records.sourceEvent(src(req), req.body || {}));

// ---------- Tela (admin)

export const listSources = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Sources.listSources(req.user.companyId));
};

export const createSource = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Sources.createSource(req.user.companyId, req.body || {}));
};

export const updateSource = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Sources.updateSource(req.user.companyId, id(req.params.sourceId), req.body || {}));
};

export const generateToken = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Sources.generateToken(req.user.companyId, id(req.params.sourceId)));
};

export const revokeToken = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Sources.revokeToken(req.user.companyId, id(req.params.sourceId)));
};

export const deleteSource = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  await Sources.deleteSource(req.user.companyId, id(req.params.sourceId));
  return res.status(200).json({ message: "Source deleted" });
};

// ---------- Visão 360 do contato

export const contactRecords = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Records.contactRecords(req.user.companyId, id(req.params.contactId)));

export const setContactDocument = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Records.setContactDocument(req.user.companyId, id(req.params.contactId), req.body?.document));
