import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import { getIO } from "../libs/socket";
import { serializeAgent } from "../services/AIAgentServices/AIAgentService";
import * as Builder from "../services/AgentBuilderServices/BuilderService";

/** Criação do agente em time-line (22/12/2026). Permissão: ai.manage. */
const guard = (req: Request): void => {
  if (!isAllowed(req)) throw new AppError("ERR_NO_PERMISSION", 403);
};

const notify = async (req: Request): Promise<void> => {
  const { companyId } = req.user;
  const agent = await Builder.findAgent(req.params.id, companyId);
  getIO()
    .to(`company-${companyId}-mainchannel`)
    .emit(`company-${companyId}-aiagent`, {
      action: "update",
      record: await serializeAgent(agent)
    });
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  guard(req);
  return res.json(await Builder.getBuild(req.params.id, req.user.companyId));
};

export const saveDraft = async (
  req: Request,
  res: Response
): Promise<Response> => {
  guard(req);
  return res.json(
    await Builder.saveDraft(req.params.id, req.user.companyId, req.body || {})
  );
};

export const discardDraft = async (
  req: Request,
  res: Response
): Promise<Response> => {
  guard(req);
  return res.json(
    await Builder.discardDraft(req.params.id, req.user.companyId)
  );
};

const KINDS = ["generate", "convert", "improve", "test"];
export const start = async (req: Request, res: Response): Promise<Response> => {
  guard(req);
  const { kind, newCustomers } = req.body || {};
  if (!KINDS.includes(kind)) throw new AppError("ERR_NOT_FOUND", 404);
  return res.json(
    await Builder.startJob(
      req.params.id,
      req.user.companyId,
      Number(req.user.id),
      kind,
      { newCustomers: !!newCustomers }
    )
  );
};

export const job = async (req: Request, res: Response): Promise<Response> => {
  guard(req);
  return res.json(
    await Builder.getJob(req.params.id, req.params.jobId, req.user.companyId)
  );
};

export const accept = async (
  req: Request,
  res: Response
): Promise<Response> => {
  guard(req);
  return res.json(
    await Builder.acceptImprovement(req.params.id, req.user.companyId)
  );
};

export const publish = async (
  req: Request,
  res: Response
): Promise<Response> => {
  guard(req);
  const { force, activate, queueIds } = req.body || {};
  const build = await Builder.publish(
    req.params.id,
    req.user.companyId,
    { id: Number(req.user.id), admin: !!req.access?.admin },
    { force: !!force, activate: !!activate, queueIds }
  );
  await notify(req);
  return res.json(build);
};

export const restore = async (
  req: Request,
  res: Response
): Promise<Response> => {
  guard(req);
  const build = await Builder.restoreVersion(
    req.params.id,
    req.params.number,
    req.user.companyId,
    Number(req.user.id)
  );
  await notify(req);
  return res.json(build);
};
