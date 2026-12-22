import { Request, Response } from "express";
import { Op } from "sequelize";
import { cacheLayer } from "../libs/cache";
import { getIO } from "../libs/socket";
import { removeWbot } from "../libs/wbot";
import DeleteBaileysService from "../services/BaileysServices/DeleteBaileysService";
import { StartWhatsAppSession } from "../services/WbotServices/StartWhatsAppSession";

import CreateWhatsAppService from "../services/WhatsappService/CreateWhatsAppService";
import DeleteWhatsAppService from "../services/WhatsappService/DeleteWhatsAppService";
import ListWhatsAppsService from "../services/WhatsappService/ListWhatsAppsService";
import ShowWhatsAppService from "../services/WhatsappService/ShowWhatsAppService";
import UpdateWhatsAppService from "../services/WhatsappService/UpdateWhatsAppService";
import AppError from "../errors/AppError";
import { can } from "../services/AccessServices/AccessService";
import Ticket from "../models/Ticket";
import { sendWhatsappUpdate } from "../services/WhatsappService/SocketSendWhatsappUpdate";

interface WhatsappData {
  name: string;
  queueIds: number[];
  companyId: number;
  greetingMessage?: string;
  complationMessage?: string;
  outOfHoursMessage?: string;
  ratingMessage?: string;
  transferMessage?: string;
  status?: string;
  isDefault?: boolean;
  token?: string;
  channel?: string;
  provider?: string;
  // ===== EvoHub (canal WhatsApp oficial) =====
  evohubBaseUrl?: string;
  evohubToken?: string;
  evohubPhoneNumberId?: string;
  evohubWabaId?: string;
  defaultQueueId?: number | string | null;
}

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;

  // Quem monta campanha, conteúdo, fluxo ou agenda precisa escolher a conexão;
  // o gerente de setor só vê as do setor. QR Code, só quem cuida de conexões.
  const { access } = req;
  const manages = can(access, "connections.manage");
  if (
    !manages &&
    !can(
      access,
      "campaigns.manage",
      "contents.manage",
      "flows.manage",
      "ai.manage",
      "agenda.configure",
      "reports.view",
      "users.manage"
    )
  ) {
    return res.status(200).json([]);
  }

  const whatsapps = await ListWhatsAppsService({ companyId });
  if (manages) return res.status(200).json(whatsapps);
  const list =
    access.scope === "sector"
      ? whatsapps.filter(w => access.whatsappIds.includes(w.id))
      : whatsapps;
  return res.status(200).json(
    list.map(w => ({
      id: w.id,
      name: w.name,
      channel: w.channel,
      status: w.status,
      isDefault: w.isDefault,
      queues: w.queues
    }))
  );
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const {
    name,
    status,
    isDefault,
    greetingMessage,
    complationMessage,
    outOfHoursMessage,
    ratingMessage,
    transferMessage,
    queueIds,
    token,
    channel,
    provider,
    evohubBaseUrl,
    evohubToken,
    evohubPhoneNumberId,
    evohubWabaId,
    defaultQueueId
  }: WhatsappData = req.body;
  const { companyId } = req.user;

  const { whatsapp, oldDefaultWhatsapp } = await CreateWhatsAppService({
    name,
    status,
    isDefault,
    greetingMessage,
    complationMessage,
    outOfHoursMessage,
    ratingMessage,
    transferMessage,
    queueIds,
    companyId,
    token,
    channel,
    provider,
    evohubBaseUrl,
    evohubToken,
    evohubPhoneNumberId,
    evohubWabaId,
    defaultQueueId
  });

  sendWhatsappUpdate(whatsapp);

  if (oldDefaultWhatsapp) {
    sendWhatsappUpdate(oldDefaultWhatsapp);
  }

  // O canal oficial (EvoHub) recebe mensagens por webhook e não usa sessão
  // Baileys — só o canal "whatsapp" (não oficial) precisa iniciar o wbot.
  if (whatsapp.channel === "whatsapp") {
    StartWhatsAppSession(whatsapp, companyId);
  }

  return res.status(200).json(whatsapp);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { whatsappId } = req.params;
  const { companyId } = req.user;
  const { session } = req.query;

  const whatsapp = await ShowWhatsAppService(whatsappId, {
    hideSession: session === "0"
  });

  if (whatsapp && whatsapp.companyId !== companyId) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  if (!whatsapp) {
    throw new AppError("ERR_NO_WAPP_FOUND", 404);
  }

  return res.status(200).json(whatsapp);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { whatsappId } = req.params;
  const whatsappData = req.body;
  const { companyId } = req.user;
  const { whatsapp, oldDefaultWhatsapp } = await UpdateWhatsAppService({
    whatsappData,
    whatsappId,
    companyId
  });

  sendWhatsappUpdate(whatsapp);

  if (oldDefaultWhatsapp) {
    sendWhatsappUpdate(oldDefaultWhatsapp);
  }

  return res.status(200).json(whatsapp);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { whatsappId } = req.params;
  const { companyId } = req.user;
  const { closeTickets } = req.query;

  const io = getIO();

  const whatsapp = await ShowWhatsAppService(whatsappId);

  if (whatsapp && whatsapp.companyId !== companyId) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  if (!whatsapp) {
    throw new AppError("ERR_NO_WAPP_FOUND", 404);
  }

  if (closeTickets === "true") {
    const closedTickets = (
      await Ticket.update(
        { status: "closed" },
        {
          where: {
            whatsappId,
            status: { [Op.or]: ["open", "pending"] }
          },
          returning: true
        }
      )
    )[1];

    closedTickets.forEach(ticket => {
      io.to(`company-${companyId}-mainchannel`).emit(
        `company-${companyId}-ticket`,
        {
          action: "delete",
          ticketId: ticket.id
        }
      );
    });
  } else {
    const openTickets: Ticket[] = await whatsapp.$get("tickets", {
      where: {
        status: { [Op.or]: ["open", "pending"] }
      }
    });

    if (openTickets.length > 0) {
      throw new AppError(
        "Não é possível remover conexão que contém tickets não resolvidos"
      );
    }
  }

  if (whatsapp.channel === "whatsapp") {
    await DeleteBaileysService(whatsappId);
    await cacheLayer.delFromPattern(`sessions:${whatsappId}:*`);
    removeWbot(+whatsappId);
  }

  await DeleteWhatsAppService(whatsappId);

  io.to(`company-${companyId}-admin`).emit(`company-${companyId}-whatsapp`, {
    action: "delete",
    whatsappId: +whatsappId
  });

  return res.status(200).json({ message: "Session disconnected." });
};
