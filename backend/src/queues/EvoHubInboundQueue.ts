import Bull from "bull";
import { logger } from "../utils/logger";
import Whatsapp from "../models/Whatsapp";
import Message from "../models/Message";
import CampaignShipping from "../models/CampaignShipping";
import CreateOrUpdateContactService from "../services/ContactServices/CreateOrUpdateContactService";
import FindOrCreateTicketService from "../services/TicketServices/FindOrCreateTicketService";
import CreateMessageService from "../services/MessageServices/CreateMessageService";
import { saveReferral } from "../services/CtwaServices/CtwaService";
import { dispatchWebhookEvent } from "../services/WebhookServices/DispatchWebhook";
import { handleCampaignButtonLead } from "../services/CampaignService/HandleCampaignButtonLead";
import { handleSurveyReply } from "../services/AutomationServices/HandleSurveyReplyService";
import { dispatchMessageStatus } from "../services/WebhookServices/DispatchMessageStatus";

/**
 * Processa em background os eventos recebidos do EvoHub (Cloud API oficial).
 * Reaproveita os MESMOS serviços que o fluxo Baileys usa pra persistir:
 *   CreateOrUpdateContactService -> FindOrCreateTicketService -> CreateMessageService
 * Assim contato, ticket, fila, socket e UI funcionam igual ao WhatsApp normal.
 */

export const EVOHUB_CHANNEL = "whatsapp_oficial";

const redisConnection = process.env.REDIS_URI || process.env.IO_REDIS_SERVER || "";

export const evoHubInboundQueue = new Bull("EvoHubInbound", redisConnection, {
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "fixed", delay: 5000 },
    removeOnComplete: 1000,
    removeOnFail: 5000
  }
});

export interface EvoHubInboundJob {
  whatsappId: number;
  payload: any; // envelope padrão da Meta: { entry: [{ changes: [{ value }] }] }
}

export async function addEvoHubInboundJob(data: EvoHubInboundJob): Promise<void> {
  await evoHubInboundQueue.add(data);
}

// status oficial da Meta -> ack numérico do ticketz (0..3)
const ACK_MAP: Record<string, number> = {
  sent: 1,
  delivered: 2,
  read: 3,
  failed: 0
};

/**
 * Extrai corpo + tipo de mídia de uma mensagem recebida.
 * OBS: em mídia, guardamos o media_id da Meta em mediaUrl. O download real
 * (getMediaUrl -> baixar -> salvar no /public) é um passo separado (ver TODO).
 */
function extractContent(msg: any): {
  body: string;
  mediaType: string;
  mediaUrl?: string;
} {
  switch (msg.type) {
    case "text":
      return { body: msg.text?.body || "", mediaType: "chat" };
    case "image":
      return { body: msg.image?.caption || "", mediaType: "image", mediaUrl: msg.image?.id };
    case "video":
      return { body: msg.video?.caption || "", mediaType: "video", mediaUrl: msg.video?.id };
    case "audio":
      return { body: "", mediaType: "audio", mediaUrl: msg.audio?.id };
    case "document":
      return {
        body: msg.document?.caption || msg.document?.filename || "",
        mediaType: "document",
        mediaUrl: msg.document?.id
      };
    case "sticker":
      return { body: "", mediaType: "sticker", mediaUrl: msg.sticker?.id };
    case "location":
      return {
        body: `location: ${msg.location?.latitude},${msg.location?.longitude}`,
        mediaType: "chat"
      };
    case "button":
      return { body: msg.button?.text || "", mediaType: "chat" };
    case "interactive":
      return {
        body:
          msg.interactive?.button_reply?.title ||
          msg.interactive?.list_reply?.title ||
          "",
        mediaType: "chat"
      };
    default:
      return { body: `[tipo '${msg.type}' ainda nao tratado]`, mediaType: "chat" };
  }
}

/**
 * Processa um envelope do EvoHub (mensagens recebidas + status). Usado pela
 * fila e também direto pelo controller quando o Redis/fila está indisponível.
 */
export async function processEvoHubPayload(
  data: EvoHubInboundJob
): Promise<void> {
  const { whatsappId, payload } = data;

  const whatsapp = await Whatsapp.findByPk(whatsappId);
  if (!whatsapp) {
    logger.warn(`[EvoHub] conexao ${whatsappId} nao encontrada; ignorando evento`);
    return;
  }
  const { companyId } = whatsapp;

  const changes =
    payload?.entry?.flatMap((e: any) => e.changes || []) ?? [];

  for (const change of changes) {
    const value = change?.value || {};

    // 1) Mensagens RECEBIDAS
    for (const msg of value.messages || []) {
      const waId: string = msg.from; // ex.: "5516999999999"
      const profileName =
        value.contacts?.find((c: any) => c.wa_id === waId)?.profile?.name || waId;

      const contact = await CreateOrUpdateContactService({
        name: profileName,
        number: waId,
        isGroup: false,
        companyId,
        channel: EVOHUB_CHANNEL
      });

      const { ticket } = await FindOrCreateTicketService(
        contact,
        whatsapp.id,
        companyId,
        { incrementUnread: true }
      );

      const { body, mediaType, mediaUrl } = extractContent(msg);

      // Diagnóstico: o que o EvoHub entregou de fato (tipo/mídia/campos do
      // botão/contexto). Ajuda a ver se o toque chega como "button",
      // "interactive" ou "text".
      logger.info(
        `[EvoHub] msg recebida ticket=${ticket.id} type=${msg.type} mediaType=${mediaType} bodyLen=${
          (body || "").length
        } hasButton=${!!msg.button} hasInteractive=${!!msg.interactive} hasContext=${!!msg.context} contextId=${
          msg.context?.id || "-"
        }`
      );

      // Resposta citando uma mensagem nossa (ex.: botão de pesquisa/campanha):
      // guarda a citação quando a mensagem citada existe no banco. Os fluxos
      // usam isso para casar a resposta com a pergunta certa.
      let quotedMsgId: string | undefined;
      if (msg.context?.id) {
        const quotedExists = await Message.count({ where: { id: msg.context.id } });
        if (quotedExists) quotedMsgId = msg.context.id;
      }

      await CreateMessageService({
        messageData: {
          id: msg.id, // wamid oficial
          ticketId: ticket.id,
          contactId: contact.id,
          quotedMsgId,
          body,
          fromMe: false,
          read: false,
          mediaType,
          mediaUrl,
          ack: 0,
          channel: EVOHUB_CHANNEL
        },
        companyId
      });

      // Lead de CAMPANHA: toque num botão de resposta rápida do template OU um
      // texto que bate com um gatilho configurado (alguns proxies entregam o
      // toque do botão como mensagem de texto). Manda o lead direto para o
      // rodízio de vendedores. Best-effort: não interrompe o processamento.
      const isButtonReply =
        msg.type === "button" ||
        (msg.type === "interactive" && !!msg.interactive?.button_reply);

      // Resposta de uma PESQUISA de automação (PSI): casa pela wamid (context.id)
      // da mensagem que enviamos. Ramifica por banda (nota 5 -> CEM/agradecimento;
      // nota 1-4 -> avisa qualidade). Best-effort.
      if (isButtonReply && body && msg.context?.id) {
        await handleSurveyReply({
          companyId,
          contextId: msg.context.id,
          buttonText: body
        });
      }

      if (body && (isButtonReply || mediaType === "chat")) {
        logger.info(
          `[EvoHub] possivel lead de campanha (ticket=${ticket.id}) type=${msg.type} botao=${isButtonReply} texto="${String(
            body
          ).slice(0, 60)}"`
        );
        await handleCampaignButtonLead({
          companyId,
          ticketId: ticket.id,
          buttonText: body,
          whatsappId: whatsapp.id,
          isButton: isButtonReply,
          contextId: msg.context?.id,
          contactNumber: waId
        });
      }

      // Atribuição Click-to-WhatsApp: se a mensagem veio de um clique em anúncio,
      // a Meta manda um objeto `referral`. Salva de qual anúncio veio (1 por
      // ticket) e dispara o webhook ctwa.lead (automações no n8n). Best-effort.
      if (msg.referral) {
        const saved = await saveReferral(msg.referral, {
          companyId,
          ticketId: ticket.id,
          contactId: contact.id,
          whatsappId: whatsapp.id
        });
        if (saved?.created) {
          logger.info(
            `[CTWA] lead do anúncio ${msg.referral.source_id || "?"} (ticket=${ticket.id})`
          );
          dispatchWebhookEvent(companyId, "ctwa.lead", {
            whatsappId: whatsapp.id,
            ticketId: ticket.id,
            contact: { id: contact.id, name: contact.name, number: contact.number },
            referral: msg.referral
          });
        }
      }
    }

    // 2) STATUS de mensagens enviadas (sent/delivered/read/failed) -> ack
    for (const st of value.statuses || []) {
      const ack = ACK_MAP[st.status] ?? 0;
      // Não regride o status (ex.: "delivered" chegando depois de "read").
      const current = await Message.findByPk(st.id, {
        attributes: ["id", "ack"]
      });
      const regress =
        !!current && st.status !== "failed" && (current.ack ?? 0) >= ack;
      if (!regress) {
        await Message.update({ ack }, { where: { id: st.id } });
      }

      // Webhook de saída: mensagem entregue / lida / falhou.
      if (
        current &&
        !regress &&
        ["delivered", "read", "failed"].includes(st.status)
      ) {
        dispatchMessageStatus(companyId, st.id, st.status, {
          whatsappId: whatsapp.id,
          error: st.status === "failed" ? st.errors || null : null
        });
      }

      // Auditoria de campanha: atualiza o disparo correspondente (por wamid)
      // com o status real da Meta e a data/hora do evento. Best-effort.
      try {
        const when = st.timestamp
          ? new Date(Number(st.timestamp) * 1000)
          : new Date();
        const patch: any = { ackStatus: st.status };
        if (st.status === "delivered") patch.ackDeliveredAt = when;
        else if (st.status === "read") patch.ackReadAt = when;
        else if (st.status === "failed") {
          patch.ackFailedAt = when;
          patch.failReason =
            st.errors?.[0]?.message ||
            st.errors?.[0]?.title ||
            st.errors?.[0]?.error_data?.details ||
            "falha no envio";
        }
        const [updated] = await CampaignShipping.update(patch, {
          where: { wamid: st.id }
        });
        if (updated) {
          logger.info(
            `[Campanha][auditoria] disparo wamid=${st.id} -> ${st.status}${
              patch.failReason ? ` (${patch.failReason})` : ""
            }`
          );
        }
      } catch (e) {
        // best-effort
      }
    }
  }
}

evoHubInboundQueue.process(async job =>
  processEvoHubPayload(job.data as EvoHubInboundJob)
);

// Sem estes handlers, um job que falha (ex.: erro de banco) some em silêncio
// depois das tentativas — e a mensagem não aparece no ticketz sem nenhum log.
evoHubInboundQueue.on("failed", (job, err) => {
  logger.error(
    `[EvoHub] FALHA ao processar evento da conexão ${
      job?.data?.whatsappId
    } (tentativa ${job?.attemptsMade}/${job?.opts?.attempts}): ${
      err?.message
    }`
  );
});
evoHubInboundQueue.on("error", err => {
  logger.error(`[EvoHub] erro na fila de entrada (Redis?): ${err?.message}`);
});

logger.info("[EvoHub] fila de entrada registrada");
