import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import CampaignShipping from "../../models/CampaignShipping";
import ContactTag from "../../models/ContactTag";
import Queue from "../../models/Queue";
import Tag from "../../models/Tag";
import Ticket from "../../models/Ticket";
import TicketTag from "../../models/TicketTag";
import normalizePhone from "../../helpers/NormalizePhone";
import { logger } from "../../utils/logger";

/**
 * Resposta de campanha com etiqueta e fila (18/12/2026, validado com o Ryan).
 *
 * Campanhas diferentes saem do MESMO número. Quando o cliente responde (até 7
 * dias depois do envio), a resposta é ligada à campanha que ele recebeu:
 *  1) pela mensagem citada (wamid no número oficial), senão
 *  2) pela última campanha enviada a esse número nessa conexão.
 * Então:
 *  - a conversa e o contato ganham a etiqueta da campanha;
 *  - a conversa entra na fila da campanha (a campanha manda, mesmo se o
 *    cliente tiver dono na carteira; o dono continua na carteira). Conversa já
 *    com um atendente não é tirada dele.
 *  - fila sem agente de IA: o agente padrão da conexão não responde por cima
 *    (as pessoas da fila respondem). Fila com agente: o agente da fila atende.
 */

const LOOKBACK_DAYS = 7;

/** Confere se etiqueta e fila são da empresa. */
export async function sanitizeRouting(
  companyId: number,
  data: { tagId?: any; queueId?: any }
): Promise<{ tagId?: number | null; queueId?: number | null }> {
  const out: { tagId?: number | null; queueId?: number | null } = {};
  if (data.tagId !== undefined) {
    const id = Number(data.tagId) || null;
    if (id) {
      const tag = await Tag.findOne({
        where: { id, companyId },
        attributes: ["id"]
      });
      if (!tag) throw new AppError("ERR_CAMPAIGN_TAG_NOT_FOUND", 400);
    }
    out.tagId = id;
  }
  if (data.queueId !== undefined) {
    const id = Number(data.queueId) || null;
    if (id) {
      const queue = await Queue.findOne({
        where: { id, companyId },
        attributes: ["id"]
      });
      if (!queue) throw new AppError("ERR_CAMPAIGN_QUEUE_NOT_FOUND", 400);
    }
    out.queueId = id;
  }
  return out;
}

/** Etiqueta/fila de qualquer campanha (inclusive em andamento ou finalizada). */
export async function setRouting(
  companyId: number,
  id: number,
  data: { tagId?: any; queueId?: any }
) {
  const campaign = await Campaign.findOne({ where: { id, companyId } });
  if (!campaign) throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  const patch = await sanitizeRouting(companyId, data);
  await campaign.update(patch);
  return { id: campaign.id, tagId: campaign.tagId, queueId: campaign.queueId };
}

async function findCampaign(params: {
  companyId: number;
  whatsappId: number;
  quotedId?: string | null;
  number: string;
}): Promise<Campaign | null> {
  const where = { companyId: params.companyId, whatsappId: params.whatsappId };
  if (params.quotedId) {
    const byQuote = await CampaignShipping.findOne({
      where: { wamid: params.quotedId },
      include: [{ model: Campaign, where, required: true }]
    });
    if (byQuote?.campaign) return byQuote.campaign;
  }
  const number = normalizePhone(params.number).phone;
  if (!number) return null;
  const since = new Date(Date.now() - LOOKBACK_DAYS * 864e5);
  const last = await CampaignShipping.findOne({
    where: {
      number,
      [Op.or]: [
        { deliveredAt: { [Op.gte]: since } },
        { deliveredAt: null, createdAt: { [Op.gte]: since } }
      ]
    },
    include: [{ model: Campaign, where, required: true }],
    order: [["createdAt", "DESC"]]
  });
  return last?.campaign || null;
}

/**
 * Chamado para cada mensagem RECEBIDA (antes da IA e dos fluxos). Nunca lança
 * e nunca consome a mensagem.
 */
export async function applyCampaignReply(message: any): Promise<void> {
  try {
    if (!message || message.fromMe) return;
    const ticket: Ticket = message.ticket;
    if (!ticket || ticket.isGroup || !ticket.whatsappId) return;
    const number = message.ticket?.contact?.number || message.contact?.number;
    if (!number) return;
    const campaign = await findCampaign({
      companyId: message.companyId,
      whatsappId: ticket.whatsappId,
      quotedId: message.quotedMsgId || null,
      number
    });
    if (!campaign || (!campaign.tagId && !campaign.queueId)) return;

    const done: string[] = [];
    if (campaign.tagId) {
      const [, newTicketTag] = await TicketTag.findOrCreate({
        where: { ticketId: ticket.id, tagId: campaign.tagId },
        defaults: { ticketId: ticket.id, tagId: campaign.tagId } as any
      });
      const [, newContactTag] = await ContactTag.findOrCreate({
        where: { contactId: ticket.contactId, tagId: campaign.tagId },
        defaults: { contactId: ticket.contactId, tagId: campaign.tagId } as any
      });
      if (newTicketTag) done.push("etiqueta na conversa");
      if (newContactTag) done.push("etiqueta no contato");
    }
    let fresh = await Ticket.findByPk(ticket.id);
    if (
      campaign.queueId &&
      fresh &&
      !fresh.userId &&
      fresh.queueId !== campaign.queueId
    ) {
      const queue = await Queue.findByPk(campaign.queueId, {
        attributes: ["id", "aiAgentId"]
      });
      await fresh.update({
        queueId: campaign.queueId,
        status: fresh.status === "closed" ? "pending" : fresh.status,
        // sem IA na fila da campanha: as pessoas da fila respondem
        ...(queue?.aiAgentId ? {} : { useAgent: false }),
        chatbot: false
      } as any);
      done.push(`fila ${campaign.queueId}`);
    }
    if (!done.length) return;
    logger.info(
      `[Campanha] resposta da campanha ${campaign.id} "${campaign.name}" (ticket=${ticket.id}): ${done.join(", ")}`
    );
    try {
      // eslint-disable-next-line global-require
      const ShowTicketService =
        require("../TicketServices/ShowTicketService").default;
      // eslint-disable-next-line global-require
      const {
        websocketUpdateTicket
      } = require("../TicketServices/UpdateTicketService");
      fresh = await ShowTicketService(ticket.id, message.companyId);
      websocketUpdateTicket(fresh);
    } catch (e) {
      // best-effort
    }
  } catch (err: any) {
    logger.warn(
      `[Campanha] etiqueta/fila da resposta não aplicada: ${err?.message}`
    );
  }
}
