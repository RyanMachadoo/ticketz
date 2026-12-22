import { Request, Response } from "express";
import fs from "fs";
import AppError from "../errors/AppError";
import Ticket from "../models/Ticket";
import Whatsapp from "../models/Whatsapp";
import { getMetaWindow } from "../services/EvoHubServices/MetaWindowService";
import {
  listForTicket,
  sendFromTicket
} from "../services/EvoHubServices/AttendantTemplateService";

/** Janela de 24h da Meta e templates dentro da conversa (22/12/2026). */

export const show = async (req: Request, res: Response): Promise<Response> => {
  const ticket = await Ticket.findOne({
    where: { id: Number(req.params.ticketId) || 0, companyId: req.user.companyId },
    include: ["contact"]
  });
  if (!ticket) throw new AppError("ERR_NO_TICKET_FOUND", 404);
  const conn = await Whatsapp.findByPk(ticket.whatsappId);
  return res.json(await getMetaWindow(conn, ticket.contact?.number));
};

export const templates = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await listForTicket(
      Number(req.user.companyId),
      Number(req.user.id),
      Number(req.params.ticketId) || 0
    )
  );

export const send = async (req: Request, res: Response): Promise<Response> => {
  const file = req.file as Express.Multer.File | undefined;
  try {
    let values: any = {};
    try {
      values =
        typeof req.body.values === "string"
          ? JSON.parse(req.body.values)
          : req.body.values || {};
    } catch (e) {
      throw new AppError("ERR_WA_TEMPLATE_MISSING_FIELD", 400);
    }
    const out = await sendFromTicket(
      Number(req.user.companyId),
      Number(req.user.id),
      Number(req.params.ticketId) || 0,
      {
        name: String(req.body.name || ""),
        language: String(req.body.language || ""),
        values,
        media: file
          ? {
              path: file.path,
              mimetype: file.mimetype,
              originalname: file.originalname
            }
          : null
      }
    );
    return res.json(out);
  } finally {
    if (file) fs.unlink(file.path, () => null);
  }
};
