import { Request, Response } from "express";
import {
  ticketFolders,
  getTicketViews,
  saveTicketViews
} from "../services/TicketServices/TicketFoldersService";

/** Pastas e visões salvas da tela de conversas. */
export const folders = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId, id } = req.user;
  return res.json(await ticketFolders(companyId, Number(id)));
};

export const listViews = async (
  req: Request,
  res: Response
): Promise<Response> => {
  return res.json(await getTicketViews(Number(req.user.id)));
};

export const saveViews = async (
  req: Request,
  res: Response
): Promise<Response> => {
  return res.json(await saveTicketViews(Number(req.user.id), req.body?.views));
};
