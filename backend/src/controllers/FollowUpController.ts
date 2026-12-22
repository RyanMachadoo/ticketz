import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import * as F from "../services/FollowUpServices/FollowUpService";

/** Follow-up autônomo da IA (18/12/2026). */

const cid = (req: Request) => Number(req.user.companyId);
const admin = (req: Request) => {
  if (!isAllowed(req))
    throw new AppError("ERR_NO_PERMISSION", 403);
};

export const listRules = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await F.listRules(cid(req)));
};

export const options = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await F.ruleOptions(cid(req)));
};

export const createRule = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await F.createRule(cid(req), req.body || {}));
};

export const updateRule = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(
    await F.updateRule(cid(req), Number(req.params.ruleId), req.body || {})
  );
};

export const deleteRule = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  await F.deleteRule(cid(req), Number(req.params.ruleId));
  return res.json({ ok: true });
};

export const previewRule = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await F.previewRule(cid(req), Number(req.params.ruleId)));
};

export const listActions = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await F.listActions(cid(req), req.query as any));
};

export const listPaused = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await F.listPaused(cid(req)));
};

/** Painel do contato (qualquer usuário). */
export const contactFollowUp = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(await F.contactFollowUp(cid(req), Number(req.params.contactId)));

/** Pausar/retomar o follow-up de um cliente: qualquer usuário (painel do contato). */
export const setPaused = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await F.setContactPaused(
      cid(req),
      Number(req.params.contactId),
      !!(req.body || {}).paused
    )
  );
