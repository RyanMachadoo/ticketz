import { Request, Response } from "express";
import AppError from "../errors/AppError";
import { exportCrmMetrics, getCrmMetrics, parseFilters } from "../services/CrmServices/MetricsService";
import { getFlowMetrics, getFlowsMetrics } from "../services/FlowServices/FlowMetricsService";

/**
 * Métricas do CRM e dos fluxos (fase 3). Validado com o Ryan (27/11/2026):
 * todos os usuários veem tudo. Desde 22/12/2026, cada um vê os números do seu
 * alcance (o vendedor, os dele; o gerente, os do setor).
 */
export const crm = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await getCrmMetrics(req.user.companyId, { ...parseFilters(req.query), access: req.access }));

export const crmExport = async (req: Request, res: Response): Promise<Response> => {
  const filters = { ...parseFilters(req.query), access: req.access };
  const buffer = await exportCrmMetrics(req.user.companyId, filters);
  const stamp = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="metricas-crm-${stamp}.xlsx"`);
  return res.status(200).send(buffer);
};

export const flows = async (req: Request, res: Response): Promise<Response> =>
  res.status(200).json(await getFlowsMetrics(req.user.companyId, parseFilters(req.query)));

export const flow = async (req: Request, res: Response): Promise<Response> => {
  const flowId = Number(req.params.flowId);
  if (!Number.isInteger(flowId) || flowId <= 0) throw new AppError("ERR_INVALID_ID", 400);
  return res.status(200).json(await getFlowMetrics(req.user.companyId, flowId, parseFilters(req.query)));
};
