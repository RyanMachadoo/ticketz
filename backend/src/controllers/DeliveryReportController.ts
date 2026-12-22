import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import {
  exportDeliveryReport,
  getDeliveryReport,
  getRecipients,
  parseReportFilters
} from "../services/DeliveryReportServices/DeliveryReportService";

/** Relatórios de entrega (15/12/2026): admin e perfis com "reports.view". */
const ensureAdmin = (req: Request): void => {
  if (!isAllowed(req)) throw new AppError("ERR_NO_PERMISSION", 403);
};

const filtersOf = (req: Request) => ({
  ...parseReportFilters(req.query),
  ...(req.access && !req.access.admin && req.access.scope === "sector"
    ? { whatsappIds: req.access.whatsappIds }
    : {})
});

export const index = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  return res.status(200).json(await getDeliveryReport(req.user.companyId, filtersOf(req)));
};

export const recipients = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  const status = req.query.status ? String(req.query.status) : null;
  return res
    .status(200)
    .json(await getRecipients(req.user.companyId, filtersOf(req), status, Number(req.query.page) || 1));
};

export const exportXlsx = async (req: Request, res: Response): Promise<Response> => {
  ensureAdmin(req);
  const buffer = await exportDeliveryReport(req.user.companyId, filtersOf(req));
  const stamp = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="relatorio-entregas-${stamp}.xlsx"`);
  return res.status(200).send(buffer);
};
