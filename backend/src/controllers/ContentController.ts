import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import * as Contents from "../services/ContentServices/ContentService";
import * as Settings from "../services/ContentServices/ContentSettingsService";
import * as OptOuts from "../services/ContentServices/OptOutService";

/**
 * Conteúdo recorrente (CRM fase 5). Mesma regra dos fluxos: todos veem; só
 * admin cria, edita, ativa, testa e configura. Preferências (opt-out) do
 * contato podem ser alteradas por qualquer usuário.
 */
const ensureAdmin = (req: Request): void => {
  if (!isAllowed(req)) throw new AppError("ERR_NO_PERMISSION", 403);
};
const id = (v: any): number => {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new AppError("ERR_INVALID_ID", 400);
  return n;
};

export const index = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Contents.listContents(req.user.companyId));

export const show = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Contents.showContent(req.user.companyId, id(req.params.contentId)));

export const store = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Contents.createContent(req.user.companyId, Number(req.user.id), req.body || {}));
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Contents.updateContent(req.user.companyId, Number(req.user.id), id(req.params.contentId), req.body || {}));
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  await Contents.deleteContent(req.user.companyId, id(req.params.contentId));
  return res.status(200).json({ message: "Content deleted" });
};

export const status = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Contents.setStatus(req.user.companyId, Number(req.user.id), id(req.params.contentId), String(req.body?.status || "")));
};

export const test = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Contents.sendTest(req.user.companyId, id(req.params.contentId), String(req.body?.number || "")));
};

export const deliveries = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Contents.listDeliveries(req.user.companyId, id(req.params.contentId), Number(req.query.page) || 1));

export const preview = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Contents.preview(req.user.companyId, req.body?.audience || {}));

export const categories = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await Settings.listCategories(req.user.companyId));

export const createCategory = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Settings.createCategory(req.user.companyId, req.body || {}));
};

export const updateCategory = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Settings.updateCategory(req.user.companyId, id(req.params.categoryId), req.body || {}));
};

export const getSettings = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Settings.getContentSettings(req.user.companyId));
};

export const saveSettings = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await Settings.saveContentSettings(req.user.companyId, req.body || {}));
};

export const contactPreferences = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await OptOuts.contactPreferences(req.user.companyId, id(req.params.contactId)));

export const setContactPreference = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(
    await OptOuts.setContactPreference(
      req.user.companyId,
      Number(req.user.id),
      id(req.params.contactId),
      id(req.body?.categoryId),
      !!req.body?.optedOut
    )
  );
