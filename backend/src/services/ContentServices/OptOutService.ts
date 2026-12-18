import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import ContactOptOut from "../../models/ContactOptOut";
import ContentCategory from "../../models/ContentCategory";
import ContentDelivery from "../../models/ContentDelivery";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import FollowUpAction from "../../models/FollowUpAction";
import { logger } from "../../utils/logger";
import { getContentSettings, listCategories } from "./ContentSettingsService";

/**
 * Opt-out por categoria (fase 5, validado com o Ryan em 27/11/2026): o
 * cliente que responde uma das palavras de saída (ex.: SAIR) ou o botão "Não
 * quero receber" depois de receber um conteúdo sai SÓ da categoria desse
 * conteúdo. O atendente vê e altera no painel do contato.
 */

const norm = (s: any) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const RECENT_DAYS = 30;

/** Retorna true se a mensagem foi um pedido de saída (e foi tratada). */
export async function handleInboundOptOut(message: Message): Promise<boolean> {
  if (!message || message.fromMe) return false;
  const ticket: any = (message as any).ticket;
  if (ticket?.isGroup) return false;
  const text = norm(message.body);
  if (!text || text.length > 40) return false;
  const settings = await getContentSettings(message.companyId);
  const keywords = (settings.optOutKeywords || []).map(norm).filter(Boolean);
  if (!keywords.includes(text)) return false;
  const contactId = message.contactId || ticket?.contactId;
  if (!contactId) return false;

  // Só vale como opt-out se o cliente recebeu conteúdo recentemente.
  const last = await ContentDelivery.findOne({
    where: {
      companyId: message.companyId,
      contactId,
      status: "sent",
      sentAt: { [Op.gte]: new Date(Date.now() - RECENT_DAYS * 24 * 3600 * 1000) }
    },
    order: [["sentAt", "DESC"]]
  });

  // Follow-up da IA (18/12/2026): se o último contato nosso foi um follow-up,
  // o SAIR tira o cliente do follow-up (não de uma categoria de conteúdo).
  const lastFollowUp = await FollowUpAction.findOne({
    where: {
      companyId: message.companyId,
      contactId,
      status: "done",
      createdAt: { [Op.gte]: new Date(Date.now() - RECENT_DAYS * 24 * 3600 * 1000) }
    },
    order: [["createdAt", "DESC"]],
    attributes: ["id", "createdAt"]
  });
  if (
    lastFollowUp &&
    (!last || new Date(lastFollowUp.createdAt).getTime() > new Date(last.sentAt).getTime())
  ) {
    await Contact.update({ followUpPaused: true } as any, {
      where: { id: contactId, companyId: message.companyId }
    });
    logger.info(`[Follow-up] contato ${contactId} saiu do follow-up da IA (respondeu "${message.body}")`);
    try {
      const full = ticket?.id ? await Ticket.findByPk(ticket.id, { include: ["contact", "whatsapp"] }) : null;
      if (full) {
        // eslint-disable-next-line global-require
        const { GetCompanySetting } = require("../../helpers/CheckSettings");
        const reply = String(
          (await GetCompanySetting(message.companyId, "followUpOptOutReply", "")) ||
            "Tudo bem! Não vamos mais te enviar mensagens de acompanhamento. Se precisar, é só chamar por aqui. 😊"
        );
        // eslint-disable-next-line global-require
        const SendWhatsAppMessage = require("../WbotServices/SendWhatsAppMessage").default;
        await SendWhatsAppMessage({ body: reply, ticket: full });
      }
    } catch (err: any) {
      logger.warn(`[Follow-up] confirmação de saída não enviada: ${err?.message}`);
    }
    return true;
  }

  if (!last) return false;
  const cat = await ContentCategory.findByPk(last.categoryId);
  if (!cat) return false;

  await ContactOptOut.findOrCreate({
    where: { contactId, categoryId: cat.id },
    defaults: { companyId: message.companyId, contactId, categoryId: cat.id, source: "keyword", contentId: last.contentId } as any
  });
  logger.info(`[Conteúdos] contato ${contactId} saiu da categoria "${cat.name}" (respondeu "${message.body}")`);

  // Confirmação (o cliente acabou de escrever: dentro da janela de 24h).
  try {
    const full = ticket?.id ? await Ticket.findByPk(ticket.id, { include: ["contact", "whatsapp"] }) : null;
    if (full && settings.optOutReply) {
      // eslint-disable-next-line global-require
      const SendWhatsAppMessage = require("../WbotServices/SendWhatsAppMessage").default;
      await SendWhatsAppMessage({ body: settings.optOutReply.replace(/\{categoria\}/g, cat.name), ticket: full });
    }
  } catch (err: any) {
    logger.warn(`[Conteúdos] confirmação de opt-out não enviada: ${err?.message}`);
  }
  return true;
}

/** Categorias e se o contato saiu de cada uma (painel do contato). */
export async function contactPreferences(companyId: number, contactId: number) {
  const contact = await Contact.findOne({ where: { id: contactId, companyId } });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const cats = await listCategories(companyId);
  const outs = await ContactOptOut.findAll({ where: { contactId } });
  return cats
    .filter(c => c.isActive)
    .map(c => {
      const o = outs.find(x => x.categoryId === c.id);
      return {
        categoryId: c.id,
        name: c.name,
        optedOut: !!o,
        source: o?.source || null,
        since: o?.createdAt || null
      };
    });
}

export async function setContactPreference(companyId: number, userId: number, contactId: number, categoryId: number, optedOut: boolean) {
  const contact = await Contact.findOne({ where: { id: contactId, companyId } });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const cat = await ContentCategory.findOne({ where: { id: categoryId, companyId } });
  if (!cat) throw new AppError("ERR_CONTENT_CATEGORY_NOT_FOUND", 404);
  if (optedOut) {
    await ContactOptOut.findOrCreate({
      where: { contactId, categoryId },
      defaults: { companyId, contactId, categoryId, source: "user", userId } as any
    });
  } else {
    await ContactOptOut.destroy({ where: { contactId, categoryId } });
  }
  return contactPreferences(companyId, contactId);
}
