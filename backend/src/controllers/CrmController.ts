import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import * as PipelineService from "../services/CrmServices/PipelineService";
import { visiblePipelines } from "../services/AccessServices/accessRules";
import * as DealService from "../services/CrmServices/DealService";
import { getContactTimeline } from "../services/CrmServices/TimelineService";

/**
 * CRM — Fase 1. Regras validadas com o Ryan (26/11/2026):
 *  - cada um vê e move os negócios do seu alcance (perfis, 22/12/2026);
 *  - só admin cria/edita funis e etapas e exclui negócios.
 */
const ensureAdmin = (req: Request): void => {
  if (!isAllowed(req)) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
};

const id = (v: any): number => {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new AppError("ERR_INVALID_ID", 400);
  return n;
};

// ---------- Funis e etapas ----------

export const listPipelines = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId } = req.user;
  const includeInactive = req.query.all === "1" || req.query.all === "true";
  const pipelines = await PipelineService.listPipelines(
    companyId,
    includeInactive
  );
  // Quem é de setor vê só os funis do setor.
  const allowed = req.access ? visiblePipelines(req.access) : null;
  return res
    .status(200)
    .json(allowed ? pipelines.filter(p => allowed.includes(p.id)) : pipelines);
};

export const createPipeline = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  const pipeline = await PipelineService.createPipeline(
    req.user.companyId,
    req.body
  );
  return res.status(200).json(pipeline);
};

export const updatePipeline = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  const pipeline = await PipelineService.updatePipeline(
    req.user.companyId,
    id(req.params.pipelineId),
    req.body
  );
  return res.status(200).json(pipeline);
};

export const deletePipeline = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  await PipelineService.deletePipeline(
    req.user.companyId,
    id(req.params.pipelineId)
  );
  return res.status(200).json({ message: "Pipeline deleted" });
};

export const reorderPipelines = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(id);
  await PipelineService.reorderPipelines(req.user.companyId, ids);
  return res.status(200).json({ message: "ok" });
};

export const createStage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  const stage = await PipelineService.createStage(
    req.user.companyId,
    id(req.params.pipelineId),
    req.body
  );
  return res.status(200).json(stage);
};

export const updateStage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  const stage = await PipelineService.updateStage(
    req.user.companyId,
    id(req.params.stageId),
    req.body
  );
  return res.status(200).json(stage);
};

export const deleteStage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  await PipelineService.deleteStage(req.user.companyId, id(req.params.stageId));
  return res.status(200).json({ message: "Stage deleted" });
};

export const reorderStages = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(id);
  const pipeline = await PipelineService.reorderStages(
    req.user.companyId,
    id(req.params.pipelineId),
    ids
  );
  return res.status(200).json(pipeline);
};

// ---------- Negócios ----------

export const board = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const data = await DealService.getBoard(
    companyId,
    id(req.params.pipelineId),
    {
      userId: req.query.userId ? Number(req.query.userId) : null,
      search: req.query.search ? String(req.query.search) : "",
      closedDays: req.query.closedDays ? Number(req.query.closedDays) : 30,
      access: req.access
    }
  );
  return res.status(200).json(data);
};

export const createDeal = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const deal = await DealService.createDeal(
    req.user.companyId,
    Number(req.user.id),
    req.body
  );
  return res.status(200).json(deal);
};

export const showDeal = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const deal = await DealService.loadDeal(
    req.user.companyId,
    id(req.params.dealId)
  );
  return res.status(200).json(deal);
};

export const updateDeal = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const deal = await DealService.updateDeal(
    req.user.companyId,
    Number(req.user.id),
    id(req.params.dealId),
    req.body
  );
  return res.status(200).json(deal);
};

export const moveDeal = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const deal = await DealService.moveDeal(
    req.user.companyId,
    Number(req.user.id),
    id(req.params.dealId),
    {
      stageId: id(req.body?.stageId),
      index: req.body?.index !== undefined ? Number(req.body.index) : 0,
      lostReason: req.body?.lostReason ?? null
    }
  );
  return res.status(200).json(deal);
};

export const deleteDeal = async (
  req: Request,
  res: Response
): Promise<Response> => {
  ensureAdmin(req);
  await DealService.deleteDeal(req.user.companyId, id(req.params.dealId));
  return res.status(200).json({ message: "Deal deleted" });
};

export const dealEvents = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const events = await DealService.getDealEvents(
    req.user.companyId,
    id(req.params.dealId)
  );
  return res.status(200).json(events);
};

export const addNote = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const event = await DealService.addNote(
    req.user.companyId,
    Number(req.user.id),
    id(req.params.dealId),
    req.body?.text
  );
  return res.status(200).json(event);
};

// ---------- Cliente ----------

export const contactDeals = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const deals = await DealService.listContactDeals(
    req.user.companyId,
    id(req.params.contactId),
    req.access
  );
  return res.status(200).json(deals);
};

export const contactTimeline = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const data = await getContactTimeline(
    req.user.companyId,
    id(req.params.contactId)
  );
  return res.status(200).json(data);
};
