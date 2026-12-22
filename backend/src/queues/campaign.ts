import { room } from "../libs/accessRooms";
import Queue from "bull";
import moment from "moment";
import { Op, QueryTypes } from "sequelize";
import { isEmpty, isNil, isArray } from "lodash";
import path from "path";
import mime from "mime-types";
import { AnyMessageContent } from "libzapitu-rf";
import Campaign from "../models/Campaign";
import ContactList from "../models/ContactList";
import ContactListItem from "../models/ContactListItem";
import CampaignSetting from "../models/CampaignSetting";
import CampaignShipping from "../models/CampaignShipping";
import Whatsapp from "../models/Whatsapp";
import { getMessageFileOptions } from "../services/WbotServices/SendWhatsAppMedia";
import { getIO } from "../libs/socket";
import ShowService from "../services/CampaignService/ShowService";
import sequelize from "../database";
import { logger } from "../utils/logger";
import { randomValue } from "../helpers/randomValue";
import { parseToMilliseconds } from "../helpers/parseToMilliseconds";
import normalizePhone from "../helpers/NormalizePhone";
import GetWhatsappWbot from "../helpers/GetWhatsappWbot";
import OutOfTicketMessage from "../models/OutOfTicketMessages";
import { Session } from "../libs/wbot";
import { getJidOf } from "../services/WbotServices/getJidOf";
import { clearRepeatableJobsFromQueues } from "./repeatableJobs";
import * as EvoHubProvider from "../services/EvoHubServices/EvoHubProvider";
import CreateOrUpdateContactService from "../services/ContactServices/CreateOrUpdateContactService";
import FindOrCreateTicketService from "../services/TicketServices/FindOrCreateTicketService";
import CreateMessageService from "../services/MessageServices/CreateMessageService";
import {
  buildCarouselComponent,
  renderCarouselText,
  templateCarouselCards
} from "../services/CampaignService/CampaignCarousel";

// Canal oficial (EvoHub / Meta Cloud API) — mesmo valor usado no inbound.
const EVOHUB_CHANNEL = "whatsapp_oficial";

const connection = process.env.REDIS_URI || "";
export const campaignQueue = new Queue("CampaignQueue", connection);

interface ProcessCampaignData {
  id: number;
  delay: number;
}

interface DispatchCampaignData {
  campaignId: number;
  campaignShippingId: number;
  contactListItemId: number;
}

async function handleVerifyCampaigns() {
  /**
   * @todo
   * Implementar filtro de campanhas
   */
  const campaigns: { id: number; scheduledAt: string }[] =
    await sequelize.query(
      `select id, "scheduledAt" from "Campaigns" c
    where "scheduledAt" between now() and now() + '1 hour'::interval and status = 'PROGRAMADA'`,
      { type: QueryTypes.SELECT }
    );

  if (campaigns.length) {
    logger.info(`Campanhas encontradas: ${campaigns.length}`);
  }
  campaigns.forEach(campaign => {
    try {
      const now = moment();
      const scheduledAt = moment(campaign.scheduledAt);
      const delay = scheduledAt.diff(now, "milliseconds");
      logger.info(
        `Campanha enviada para a fila de processamento: Campanha=${campaign.id}, Delay Inicial=${delay}`
      );
      campaignQueue.add(
        "ProcessCampaign",
        {
          id: campaign.id,
          delay
        },
        {
          removeOnComplete: true,
          removeOnFail: 100
        }
      );
    } catch (err) {
      logger.error({ message: err?.message }, "Error verifying campaigns");
    }
  });
}

async function getCampaign(id: number) {
  return Campaign.findByPk(id, {
    include: [
      {
        model: ContactList,
        as: "contactList",
        attributes: ["id", "name"],
        include: [
          {
            model: ContactListItem,
            as: "contacts",
            attributes: ["id", "name", "number", "email", "isWhatsappValid"],
            // Carrega TODOS os contatos. O filtro por número válido é feito em
            // memória e só se aplica ao canal Baileys — no canal oficial (EvoHub)
            // não há pré-validação, então envia para todos.
            // separate:true = query própria (sem JOIN com a raiz), evitando
            // produto cartesiano/estouro de memória em listas grandes.
            separate: true
          }
        ]
      },
      {
        model: Whatsapp,
        as: "whatsapp",
        attributes: ["id", "name", "channel"]
      }
      // IMPORTANTE: NÃO incluir "shipping" aqui. Campaign hasMany contacts (N) e
      // hasMany shipping (M) no MESMO include geram um produto cartesiano N×M no
      // Sequelize (milhões de linhas em memória) -> "JavaScript heap out of memory"
      // e loop de reinício. handleProcessCampaign nunca usa campaign.shipping;
      // o prepareContact busca/atualiza o CampaignShipping por conta própria.
    ]
  });
}

async function getSettings(campaign) {
  const settings = await CampaignSetting.findAll({
    where: { companyId: campaign.companyId },
    attributes: ["key", "value"]
  });

  let messageInterval = 20;
  let longerIntervalAfter = 20;
  let greaterInterval = 60;
  let variables: any[] = [];

  settings.forEach(setting => {
    if (setting.key === "messageInterval") {
      messageInterval = JSON.parse(setting.value);
    }
    if (setting.key === "longerIntervalAfter") {
      longerIntervalAfter = JSON.parse(setting.value);
    }
    if (setting.key === "greaterInterval") {
      greaterInterval = JSON.parse(setting.value);
    }
    if (setting.key === "variables") {
      variables = JSON.parse(setting.value);
    }
  });

  return {
    messageInterval,
    longerIntervalAfter,
    greaterInterval,
    variables
  };
}

function getCampaignValidMessages(campaign) {
  const messages = [];

  if (!isEmpty(campaign.message1) && !isNil(campaign.message1)) {
    messages.push(campaign.message1);
  }

  if (!isEmpty(campaign.message2) && !isNil(campaign.message2)) {
    messages.push(campaign.message2);
  }

  if (!isEmpty(campaign.message3) && !isNil(campaign.message3)) {
    messages.push(campaign.message3);
  }

  if (!isEmpty(campaign.message4) && !isNil(campaign.message4)) {
    messages.push(campaign.message4);
  }

  if (!isEmpty(campaign.message5) && !isNil(campaign.message5)) {
    messages.push(campaign.message5);
  }

  return messages;
}

function getCampaignValidConfirmationMessages(campaign) {
  const messages = [];

  if (
    !isEmpty(campaign.confirmationMessage1) &&
    !isNil(campaign.confirmationMessage1)
  ) {
    messages.push(campaign.confirmationMessage1);
  }

  if (
    !isEmpty(campaign.confirmationMessage2) &&
    !isNil(campaign.confirmationMessage2)
  ) {
    messages.push(campaign.confirmationMessage2);
  }

  if (
    !isEmpty(campaign.confirmationMessage3) &&
    !isNil(campaign.confirmationMessage3)
  ) {
    messages.push(campaign.confirmationMessage3);
  }

  if (
    !isEmpty(campaign.confirmationMessage4) &&
    !isNil(campaign.confirmationMessage4)
  ) {
    messages.push(campaign.confirmationMessage4);
  }

  if (
    !isEmpty(campaign.confirmationMessage5) &&
    !isNil(campaign.confirmationMessage5)
  ) {
    messages.push(campaign.confirmationMessage5);
  }

  return messages;
}

function getProcessedMessage(msg: string, variables: any[], contact: any) {
  let finalMessage = msg;

  if (finalMessage.includes("{nome}")) {
    finalMessage = finalMessage.replace(/{nome}/g, contact.name);
  }

  if (finalMessage.includes("{email}")) {
    finalMessage = finalMessage.replace(/{email}/g, contact.email);
  }

  if (finalMessage.includes("{numero}")) {
    finalMessage = finalMessage.replace(/{numero}/g, contact.number);
  }

  variables.forEach(variable => {
    if (finalMessage.includes(`{${variable.key}}`)) {
      const regex = new RegExp(`{${variable.key}}`, "g");
      finalMessage = finalMessage.replace(regex, variable.value);
    }
  });

  return finalMessage;
}

async function verifyAndFinalizeCampaign(campaign: Campaign) {
  const data = await ShowService(campaign.id);

  if (data.valids === data.delivered) {
    await campaign.update({ status: "FINALIZADA", completedAt: moment() });
  }

  const io = getIO();
  io.to(room.campaigns(campaign.companyId)).emit(`company-${campaign.companyId}-campaign`, data);
}

async function prepareContact(
  campaign: Campaign,
  variables: any[],
  contact: ContactListItem,
  delay: number,
  messages: string | any[],
  confirmationMessages: string | any[]
) {
  const campaignShipping: any = {};
  campaignShipping.number = contact.number.endsWith("@lid")
    ? contact.number
    : normalizePhone(contact.number).phone;
  campaignShipping.contactId = contact.id;
  campaignShipping.campaignId = campaign.id;

  if (messages.length) {
    const radomIndex = randomValue(0, messages.length);
    const message = getProcessedMessage(
      messages[radomIndex],
      variables,
      contact
    );
    campaignShipping.message = `${message}`;
  } else {
    // Canal oficial (EvoHub) não usa message1..5 (envia template), mas a coluna
    // "message" do CampaignShipping é NOT NULL — grava vazio p/ satisfazer o banco.
    campaignShipping.message = "";
  }

  if (campaign.confirmation) {
    if (confirmationMessages.length) {
      const radomIndex = randomValue(0, confirmationMessages.length);
      const message = getProcessedMessage(
        confirmationMessages[radomIndex],
        variables,
        contact
      );
      campaignShipping.confirmationMessage = `${message}`;
    }
  }

  const [record, created] = await CampaignShipping.findOrCreate({
    where: {
      campaignId: campaignShipping.campaignId,
      contactId: campaignShipping.contactId
    },
    defaults: campaignShipping
  });

  if (
    !created &&
    record.deliveredAt === null &&
    record.confirmationRequestedAt === null
  ) {
    record.set(campaignShipping);
    await record.save();
  }

  if (record.deliveredAt === null && record.confirmationRequestedAt === null) {
    const nextJob = await campaignQueue.add(
      "DispatchCampaign",
      {
        campaignId: campaign.id,
        campaignShippingId: record.id,
        contactListItemId: contact.id
      },
      {
        delay,
        removeOnComplete: true,
        removeOnFail: 100
      }
    );

    await record.update({ jobId: `${nextJob.id}` });
    logger.info(
      `[Campanha] DispatchCampaign enfileirado: campanha=${campaign.id} shipping=${record.id} numero=${campaignShipping.number} jobId=${nextJob.id}`
    );
  } else {
    logger.warn(
      `[Campanha] contato PULADO (já entregue/confirmado): campanha=${campaign.id} shipping=${record.id} deliveredAt=${record.deliveredAt} confirmationRequestedAt=${record.confirmationRequestedAt}`
    );
  }
}

async function handleProcessCampaign(job) {
  try {
    const { id }: ProcessCampaignData = job.data;
    let { delay }: ProcessCampaignData = job.data;
    logger.info(`[Campanha] ProcessCampaign recebido: id=${id}`);
    const campaign = await getCampaign(id);
    const settings = await getSettings(campaign);
    if (campaign) {
      logger.info(
        `[Campanha] processando id=${campaign.id} status=${
          campaign.status
        } canal=${campaign.whatsapp?.channel} contactList=${!!campaign.contactList} contatos=${
          campaign.contactList?.contacts?.length ?? 0
        }`
      );
      if (!campaign.contactList) {
        logger.error(
          `Campanha ${campaign.id} sem lista de contatos; nada a disparar.`
        );
        await campaign.update({ status: "FINALIZADA", completedAt: moment() });
        return;
      }

      const isOfficial = campaign.whatsapp?.channel === "whatsapp_oficial";
      const allContacts = campaign.contactList.contacts || [];
      // Canal oficial (EvoHub) não tem pré-validação de número: envia para todos.
      // Canal Baileys mantém o filtro de números válidos no WhatsApp.
      const contacts = isOfficial
        ? allContacts
        : allContacts.filter(c => c.isWhatsappValid);

      // Continuação/retomada: descobre quem já foi enviado ou confirmado nesta
      // campanha e REMOVE do laço. Sem isso o "delay" acumulava também sobre os
      // já entregues, empurrando os restantes para horas no futuro (campanha
      // "travada em X de Y"). O prepareContact ainda checa por segurança, mas
      // aqui garantimos que o atraso só cresça sobre quem realmente falta.
      const processedShippings = await CampaignShipping.findAll({
        where: {
          campaignId: campaign.id,
          [Op.or]: [
            { deliveredAt: { [Op.not]: null } },
            { confirmationRequestedAt: { [Op.not]: null } }
          ]
        },
        attributes: ["contactId"]
      });
      const processedContactIds = new Set(
        processedShippings.map(s => s.contactId)
      );
      const pendingContacts = contacts.filter(
        c => !processedContactIds.has(c.id)
      );

      logger.info(
        `[Campanha] id=${campaign.id} total=${contacts.length} jaProcessados=${processedContactIds.size} pendentes=${pendingContacts.length}`
      );

      if (!pendingContacts.length) {
        logger.warn(
          `Campanha ${campaign.id} sem contatos pendentes (validos=${
            allContacts.length
          }, jaProcessados=${processedContactIds.size}, oficial=${isOfficial}).`
        );
      }

      const messages = getCampaignValidMessages(campaign);
      const confirmationMessages = campaign.confirmation
        ? getCampaignValidConfirmationMessages(campaign)
        : null;
      if (isArray(pendingContacts)) {
        let index = 0;
        pendingContacts.forEach(contact => {
          prepareContact(
            campaign,
            settings.variables,
            contact,
            delay,
            messages,
            confirmationMessages
          )
            .then(() => {
              logger.info(
                `Registro enviado pra fila de disparo: Campanha=${campaign.id};Contato=${contact.name};Delay=${delay}`
              );
            })
            .catch(err => {
              logger.error(
                `[Campanha] prepareContact falhou: campanha=${campaign.id} contato=${contact.number}: ${err?.message}`
              );
            });

          index += 1;
          if (index % settings.longerIntervalAfter === 0) {
            // intervalo maior após intervalo configurado de mensagens
            delay += parseToMilliseconds(settings.greaterInterval);
          } else {
            delay += parseToMilliseconds(
              randomValue(0, settings.messageInterval)
            );
          }
        });
        await campaign.update({ status: "EM_ANDAMENTO" });
      }
    }
  } catch (err) {
    logger.error({ message: err?.message }, "Error processing campaign");
  }
}

async function sendCampaignMessage(
  whatsappId: number,
  wbot: Session,
  jid: string,
  content: AnyMessageContent
) {
  try {
    const message = await wbot.sendMessage(jid, content);
    wbot.cacheMessage(message);
    OutOfTicketMessage.create({
      id: message.key.id,
      dataJson: JSON.stringify(message),
      whatsappId
    });
    return message;
  } catch (err) {
    logger.error({ message: err?.message }, "Error sending campaign message");
    return null;
  }
}

// Cache de media_id do EvoHub por campanha, para não re-subir a imagem do header
// a cada contato (o media_id é reutilizável). Vive no processo do worker.
const officialHeaderMediaCache = new Map<string, string>();

/**
 * Sobe a imagem anexada à campanha para o EvoHub (POST /{phoneNumberId}/media)
 * e devolve o media_id, cacheado por campanha. Usado no header de templates de
 * imagem — mais confiável que link público (não depende do /public estar exposto).
 */
async function getOfficialHeaderMediaId(
  campaign: Campaign
): Promise<string | null> {
  if (!campaign.mediaPath) return null;
  const key = `${campaign.id}:${campaign.mediaPath}`;
  const cached = officialHeaderMediaCache.get(key);
  if (cached) return cached;

  const filePath = path.resolve("public", campaign.mediaPath);
  const mimetype = (mime.lookup(filePath) || "image/jpeg").toString();
  const mediaId = await EvoHubProvider.uploadMedia(
    campaign.whatsapp,
    filePath,
    mimetype
  );
  officialHeaderMediaCache.set(key, mediaId);
  logger.info(
    `[Campanha oficial] imagem do header enviada ao EvoHub: campanha=${campaign.id} media_id=${mediaId}`
  );
  return mediaId;
}

/**
 * Mídia de um cartão do carrossel: sobe ao EvoHub uma vez por campanha/cartão
 * (media_id reutilizável); se o upload falhar, usa o link público.
 */
async function getOfficialCardMedia(
  campaign: Campaign,
  index: number,
  mediaPath: string
): Promise<any> {
  const key = `${campaign.id}:card${index}:${mediaPath}`;
  const cached = officialHeaderMediaCache.get(key);
  if (cached) return { id: cached };
  try {
    const filePath = path.resolve("public", mediaPath);
    const mimetype = (mime.lookup(filePath) || "image/jpeg").toString();
    const mediaId = await EvoHubProvider.uploadMedia(
      campaign.whatsapp,
      filePath,
      mimetype
    );
    if (mediaId) {
      officialHeaderMediaCache.set(key, mediaId);
      logger.info(
        `[Campanha oficial] mídia do cartão ${index + 1} enviada ao EvoHub: campanha=${campaign.id} media_id=${mediaId}`
      );
      return { id: mediaId };
    }
  } catch (err: any) {
    const detail =
      err?.response?.data?.error?.message || err?.message || "erro";
    logger.warn(
      `[Campanha oficial] upload da mídia do cartão ${index + 1} falhou (${detail}); usando link público.`
    );
  }
  const base = process.env.BACKEND_URL || "";
  return {
    link: mediaPath.startsWith("http") ? mediaPath : `${base}/public/${mediaPath}`
  };
}

// Cache da DEFINIÇÃO do template (componentes vindos da Meta) por campanha —
// o template raramente muda; as variáveis é que mudam por contato.
const officialTemplateCache = new Map<string, any>();

/** Busca na Meta (via EvoHub) a definição do template usado pela campanha. */
async function getCampaignTemplate(campaign: Campaign): Promise<any | null> {
  const key = String(campaign.id);
  if (officialTemplateCache.has(key)) return officialTemplateCache.get(key);
  try {
    const all = await EvoHubProvider.getTemplates(campaign.whatsapp);
    const lang = campaign.templateLanguage || "pt_BR";
    const tpl =
      all.find(
        (t: any) => t.name === campaign.templateName && t.language === lang
      ) ||
      all.find((t: any) => t.name === campaign.templateName) ||
      null;
    officialTemplateCache.set(key, tpl);
    return tpl;
  } catch (err: any) {
    logger.warn(
      `[Campanha oficial] não consegui buscar o template '${campaign.templateName}' na Meta: ${err?.message}`
    );
    officialTemplateCache.set(key, null);
    return null;
  }
}

/** Substitui {{1}}, {{2}}... pelos parâmetros da campanha (posicional). */
function fillPlaceholders(text: string, params: string[]): string {
  return String(text || "").replace(/\{\{\s*(\d+)\s*\}\}/g, (_m, n) => {
    const i = Number(n) - 1;
    return params[i] !== undefined ? params[i] : `{{${n}}}`;
  });
}

/**
 * Reconstrói o TEXTO REAL que o cliente recebeu, a partir dos componentes do
 * template (cabeçalho, corpo, rodapé e botões) com as variáveis preenchidas.
 * É o que vai para o histórico da conversa.
 */
function renderTemplateText(tpl: any, params: string[]): string {
  if (!tpl || !isArray(tpl.components)) return "";
  const parts: string[] = [];
  for (const c of tpl.components) {
    const type = String(c?.type || "").toUpperCase();
    if (type === "HEADER") {
      const fmt = String(c?.format || "TEXT").toUpperCase();
      if (fmt === "TEXT" && c.text) parts.push(fillPlaceholders(c.text, params));
      else if (fmt === "IMAGE") parts.push("🖼️ [imagem]");
      else if (fmt === "VIDEO") parts.push("🎞️ [vídeo]");
      else if (fmt === "DOCUMENT") parts.push("📎 [documento]");
    } else if (type === "BODY") {
      parts.push(fillPlaceholders(c.text, params));
    } else if (type === "FOOTER") {
      if (c.text) parts.push(String(c.text));
    } else if (type === "BUTTONS") {
      const btns = (c.buttons || [])
        .map((b: any) => `[ ${b?.text || ""} ]`)
        .filter((s: string) => s !== "[  ]")
        .join("   ");
      if (btns) parts.push(btns);
    }
  }
  return parts.filter(Boolean).join("\n\n").trim();
}

/**
 * Espelha a mensagem de campanha enviada (canal oficial) na conversa do
 * contato, como mensagem fromMe — assim o disparo APARECE no histórico mesmo
 * antes de o cliente responder (antes, a conversa só "nascia" quando o cliente
 * respondia). "Só histórico": se o ticket for criado agora, ele nasce FECHADO
 * (não vira atendimento ativo na fila); quando o cliente responder, o webhook
 * de entrada reabre normalmente e o disparo já está no histórico.
 *
 * O corpo gravado é o TEXTO REAL do template (buscado na Meta e com as
 * variáveis preenchidas). Se a busca falhar, cai para campaign.message1 e, por
 * último, para um resumo com o nome do template e os parâmetros.
 */
async function persistOfficialCampaignCopy(
  campaign: Campaign,
  campaignShipping: CampaignShipping,
  body: string,
  wamid?: string | null
) {
  try {
    const { companyId } = campaign;
    const number = String(campaignShipping.number).replace(/\D/g, "");
    if (!number) return;

    const contact = await CreateOrUpdateContactService({
      name: campaignShipping.contact?.name || number,
      number,
      isGroup: false,
      companyId,
      channel: EVOHUB_CHANNEL
    });

    const { ticket, justCreated } = await FindOrCreateTicketService(
      contact,
      campaign.whatsappId,
      companyId,
      { incrementUnread: false }
    );

    await CreateMessageService({
      messageData: {
        id: wamid || `campaign-${campaign.id}-${campaignShipping.id}`,
        ticketId: ticket.id,
        contactId: contact.id,
        body: body || `[Campanha enviada: ${campaign.templateName}]`,
        fromMe: true,
        read: true,
        mediaType: "chat",
        ack: 1,
        channel: EVOHUB_CHANNEL
      },
      companyId
    });

    // "Só histórico": não transformar o disparo num atendimento ativo. Se o
    // ticket foi criado agora por nós, fecha de volta. Se já existia um ticket
    // aberto/pendente (cliente em atendimento), não mexe no status.
    if (justCreated) {
      await ticket.update({ status: "closed", unreadMessages: 0 });
    }
  } catch (err: any) {
    logger.warn(
      `[Campanha oficial] não consegui espelhar a cópia na conversa (campanha=${campaign.id}, shipping=${campaignShipping.id}): ${err?.message}`
    );
  }
}

/**
 * Disparo de campanha para conexão OFICIAL (EvoHub / Cloud API).
 * Envia um template aprovado da Meta:
 *  - HEADER de imagem: sobe a imagem anexada à campanha e usa o media_id (com
 *    fallback para link público). Necessário quando o template tem cabeçalho de
 *    imagem (senão a Meta rejeita).
 *  - BODY: preenche as variáveis {{1}}, {{2}}... com os valores da campanha, que
 *    podem conter {nome}, {numero}, etc. (processados por contato).
 * Não usa Baileys/wbot.
 */
async function dispatchOfficialCampaign(
  campaign: Campaign,
  campaignShipping: CampaignShipping
) {
  const settings = await getSettings(campaign);
  const contact = campaignShipping.contact;

  // Garante DDI 55 quando o número vem sem código do país (padrão BR).
  let to = String(campaignShipping.number).replace(/\D/g, "");
  if (to && !to.startsWith("55") && to.length <= 11) {
    to = `55${to}`;
  }

  const rawParams = isArray(campaign.templateParams)
    ? campaign.templateParams
    : [];
  const params = rawParams.map(p =>
    getProcessedMessage(String(p ?? ""), settings.variables, contact)
  );

  const components: any[] = [];

  // Template de carrossel: a mídia vai em cada cartão, não no cabeçalho.
  const carouselCards = templateCarouselCards(
    await getCampaignTemplate(campaign)
  );
  const processText = (s: string) =>
    getProcessedMessage(String(s ?? ""), settings.variables, contact);

  // Header de imagem (quando o template exige). Sobe a imagem ao EvoHub e usa o
  // media_id; se o upload falhar, cai para link público como fallback.
  if (campaign.mediaPath && !carouselCards.length) {
    let headerImage: any = null;
    try {
      const mediaId = await getOfficialHeaderMediaId(campaign);
      if (mediaId) headerImage = { id: mediaId };
    } catch (err: any) {
      const detail =
        err?.response?.data?.error?.message || err?.message || "erro";
      logger.warn(
        `[Campanha oficial] upload da imagem do header falhou (${detail}); usando link público como fallback.`
      );
    }
    if (!headerImage) {
      const base = process.env.BACKEND_URL || "";
      const imageUrl = campaign.mediaPath.startsWith("http")
        ? campaign.mediaPath
        : `${base}/public/${campaign.mediaPath}`;
      headerImage = { link: imageUrl };
    }
    components.push({
      type: "header",
      parameters: [{ type: "image", image: headerImage }]
    });
  }

  if (params.length) {
    components.push({
      type: "body",
      parameters: params.map(text => ({ type: "text", text }))
    });
  }

  const language = campaign.templateLanguage || "pt_BR";

  let wamid: string | null = null;
  try {
    if (carouselCards.length) {
      components.push(
        await buildCarouselComponent(
          carouselCards,
          campaign.templateCards,
          processText,
          (i, card) => getOfficialCardMedia(campaign, i, card.mediaPath)
        )
      );
    }
    const result = await EvoHubProvider.sendTemplate(
      campaign.whatsapp,
      to,
      campaign.templateName,
      language,
      components.length ? components : undefined
    );
    wamid = result?.wamid || null;
  } catch (err: any) {
    // Loga o motivo real vindo da Meta/EvoHub (ex.: header de imagem ausente,
    // template não aprovado, número inválido) para facilitar o diagnóstico.
    const detail =
      err?.response?.data?.error?.message || err?.message || "erro desconhecido";
    logger.error(
      `[Campanha oficial] falha ao enviar template '${campaign.templateName}' para ${to}: ${detail}`
    );
    // Relatórios de entrega: a recusa na hora do envio também é uma falha.
    await campaignShipping
      .update({ ackStatus: "failed", ackFailedAt: moment(), failReason: String(detail).slice(0, 1000) })
      .catch(() => undefined);
    throw err;
  }

  // Espelha a mensagem enviada na conversa do contato (fromMe), para o disparo
  // aparecer no histórico mesmo antes de o cliente responder. Usa o TEXTO REAL
  // do template (buscado na Meta, variáveis preenchidas); se falhar, cai para
  // o preview em campaign.message1 e, por último, para um resumo.
  const tpl = await getCampaignTemplate(campaign);
  let historyBody = renderTemplateText(tpl, params);
  if (historyBody && carouselCards.length) {
    historyBody = `${historyBody}\n\n${renderCarouselText(
      carouselCards,
      campaign.templateCards,
      processText
    )}`;
  }
  if (!historyBody) {
    const previewBody = getProcessedMessage(
      String(campaign.message1 || ""),
      settings.variables,
      contact
    );
    historyBody =
      previewBody && previewBody.trim()
        ? previewBody
        : `[Campanha enviada: ${campaign.templateName}${
            params.length ? ` — ${params.join(" | ")}` : ""
          }]`;
  }
  await persistOfficialCampaignCopy(
    campaign,
    campaignShipping,
    historyBody,
    wamid
  );

  // Auditoria: guarda o texto EXATO enviado a este destinatário e o wamid
  // (para casar com os eventos de status da Meta: entregue/lido/falhou).
  await campaignShipping.update({
    deliveredAt: moment(),
    wamid: wamid || null,
    sentBody: historyBody,
    ackStatus: "sent"
  });
}

async function handleDispatchCampaign(job) {
  try {
    const { data } = job;
    const { campaignShippingId, campaignId }: DispatchCampaignData = data;
    const campaign = await Campaign.findByPk(campaignId, {
      include: ["contactList", { model: Whatsapp, as: "whatsapp" }]
    });

    if (!campaign) {
      logger.error({ data }, "Campaign not found");
      return;
    }

    logger.info(
      `Disparo de campanha solicitado: Campanha=${campaignId};Registro=${campaignShippingId}`
    );

    const campaignShipping = await CampaignShipping.findByPk(
      campaignShippingId,
      {
        include: [{ model: ContactListItem, as: "contact" }]
      }
    );

    // ===== Canal WhatsApp OFICIAL (EvoHub): dispara via template aprovado =====
    if (campaign.whatsapp?.channel === "whatsapp_oficial") {
      await dispatchOfficialCampaign(campaign, campaignShipping);
      await verifyAndFinalizeCampaign(campaign);
      const ioOfficial = getIO();
      ioOfficial.emit(`company-${campaign.companyId}-campaign`, {
        action: "update",
        record: campaign
      });
      logger.info(
        `Campanha (oficial) enviada para: Campanha=${campaignId};Contato=${campaignShipping.contact.name}`
      );
      return;
    }

    // ===== Canal Baileys (fluxo original) =====
    const wbot = await GetWhatsappWbot(campaign.whatsapp);

    const shippingNumber = String(campaignShipping.number);
    const chatId = shippingNumber.endsWith("@lid")
      ? shippingNumber
      : getJidOf(shippingNumber.replace(/\D/g, ""));

    if (campaign.confirmation && campaignShipping.confirmation === null) {
      await sendCampaignMessage(campaign.whatsappId, wbot, chatId, {
        text: campaignShipping.confirmationMessage
      });
      await campaignShipping.update({ confirmationRequestedAt: moment() });
    } else {
      const sentMain: any = await sendCampaignMessage(campaign.whatsappId, wbot, chatId, {
        text: campaignShipping.message
      });
      // Relatórios de entrega: guarda o id da mensagem para casar com os
      // status do WhatsApp (entregue/lido/falhou).
      await campaignShipping.update(
        sentMain?.key?.id
          ? { wamid: sentMain.key.id, ackStatus: "sent", sentBody: campaignShipping.message }
          : { ackStatus: "failed", ackFailedAt: moment(), failReason: "falha ao enviar pela conexão" }
      );
      if (campaign.mediaPath) {
        const filePath = path.resolve("public", campaign.mediaPath);
        const content = await getMessageFileOptions(
          campaign.mediaName,
          filePath
        );
        if (Object.keys(content).length) {
          await sendCampaignMessage(campaign.whatsappId, wbot, chatId, content);
        }
      }
      await campaignShipping.update({ deliveredAt: moment() });
    }

    await verifyAndFinalizeCampaign(campaign);

    const io = getIO();
    io.to(room.campaigns(campaign.companyId)).emit(`company-${campaign.companyId}-campaign`, {
      action: "update",
      record: campaign
    });

    logger.info(
      `Campanha enviada para: Campanha=${campaignId};Contato=${campaignShipping.contact.name}`
    );
  } catch (err: unknown) {
    logger.error((err as Error).message);
  }
}

export async function startCampaignQueues() {
  await clearRepeatableJobsFromQueues([
    { name: "CampaignQueue", queue: campaignQueue }
  ]);

  campaignQueue.process("VerifyCampaignsDatabase", handleVerifyCampaigns);
  campaignQueue.process("ProcessCampaign", handleProcessCampaign);
  campaignQueue.process("DispatchCampaign", handleDispatchCampaign);
  campaignQueue.process("DispatchConfirmedCampaign", handleDispatchCampaign);

  // Marcador de versão para confirmar que o build novo está rodando.
  logger.info(
    "[Campanha] build EvoHub v3 ativo (template + header de imagem + disparo agora)"
  );

  campaignQueue.add(
    "VerifyCampaignsDatabase",
    {},
    {
      repeat: { cron: "*/20 * * * * *" },
      removeOnComplete: true,
      removeOnFail: 100
    }
  );
}
