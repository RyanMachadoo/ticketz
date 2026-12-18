import { Request, Response } from "express";
import { retryMessageMedia } from "../services/EvoHubServices/EvoHubInboundContent";

/** "Baixar mídia" de mensagem recebida no número oficial (18/12/2026). */
export const retry = async (req: Request, res: Response): Promise<Response> => {
  const message = await retryMessageMedia(
    Number(req.user.companyId),
    String(req.params.messageId)
  );
  return res.json(message);
};
