import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import User from "../models/User";
import * as C from "../services/AIControlServices/AiControlService";
import { listRuns } from "../services/CrmWatchServices/CrmWatchService";

/** Central da IA (18/12/2026). Alterar e ver o diagnóstico: só admin. */

const cid = (req: Request) => Number(req.user.companyId);
const admin = (req: Request) => {
  if (!isAllowed(req))
    throw new AppError("ERR_NO_PERMISSION", 403);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  admin(req);
  return res.json(await C.aiDiagnostics(cid(req)));
};

/** Estado leve das chaves (menu/avisos): qualquer usuário logado. */
export const state = async (req: Request, res: Response): Promise<Response> => {
  const s = await C.getAiControl(cid(req));
  return res.json({ master: s.master, features: s.features });
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  const user = await User.findByPk(req.user.id, { attributes: ["id", "name"] });
  const s = await C.setAiControl(
    cid(req),
    user ? { id: user.id, name: user.name } : null,
    req.body || {}
  );
  return res.json(s);
};

/** Últimas leituras da IA nas conversas atendidas por pessoas (22/12/2026). */
export const watchRuns = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await listRuns(cid(req), req.query as any));
};

export const setAgent = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(
    await C.setAgentActive(
      cid(req),
      Number(req.params.agentId),
      !!(req.body || {}).isActive
    )
  );
};
