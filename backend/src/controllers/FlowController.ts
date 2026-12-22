import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import * as FlowService from "../services/FlowServices/FlowService";

/**
 * Fluxos (CRM fase 2). Regras validadas com o Ryan (27/11/2026):
 *  - todos veem fluxos e execuções; só admin cria, edita, publica, ativa,
 *    pausa, exclui, testa e cancela execuções;
 *  - fluxos com gatilho manual podem ser iniciados por qualquer usuário a
 *    partir do contato.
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
  res.status(200).json(await FlowService.listFlows(req.user.companyId));

export const show = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await FlowService.getFlow(req.user.companyId, id(req.params.flowId)));

export const store = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await FlowService.createFlow(req.user.companyId, Number(req.user.id), req.body || {}));
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res
    .status(200)
    .json(await FlowService.updateFlow(req.user.companyId, Number(req.user.id), id(req.params.flowId), req.body || {}));
};

export const publish = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  const result = await FlowService.publishFlow(req.user.companyId, Number(req.user.id), id(req.params.flowId));
  if (result.issues) return res.status(422).json({ error: "ERR_FLOW_INVALID", issues: result.issues });
  return res.status(200).json(result.flow);
};

export const setActive = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res
    .status(200)
    .json(await FlowService.setActive(req.user.companyId, id(req.params.flowId), !!req.body?.active));
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  await FlowService.deleteFlow(req.user.companyId, id(req.params.flowId));
  return res.status(200).json({ message: "Flow deleted" });
};

export const runs = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(
    await FlowService.listRuns(req.user.companyId, id(req.params.flowId), {
      status: req.query.status ? String(req.query.status) : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      tests: req.query.tests === "1" || req.query.tests === "true"
    })
  );

export const showRun = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await FlowService.getRun(req.user.companyId, id(req.params.runId)));

export const cancelRun = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  await FlowService.cancelRunById(req.user.companyId, id(req.params.runId));
  return res.status(200).json({ message: "Run cancelled" });
};

export const test = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  const result = await FlowService.startTest(req.user.companyId, Number(req.user.id), id(req.params.flowId), req.body || {});
  if (result.issues) return res.status(422).json({ error: "ERR_FLOW_INVALID", issues: result.issues });
  return res.status(200).json(result);
};

export const manualList = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await FlowService.listManualFlows(req.user.companyId));

export const startManual = async (req: Request, res: Response): Promise<Response> => {
  const result = await FlowService.startManual(
    req.user.companyId,
    Number(req.user.id),
    id(req.params.flowId),
    id(req.body?.contactId),
    req.body?.ticketId ? Number(req.body.ticketId) : null
  );
  return res.status(200).json(result);
};

/** POST /flows/events (token do API interno). */
export const apiEvent = async (req: Request, res: Response): Promise<Response> => {
  const companyId = (req as any).automationCompanyId as number;
  return res.status(200).json(await FlowService.handleApiEvent(companyId, req.body || {}));
};
