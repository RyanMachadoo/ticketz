import mime from "mime-types";
import AppError from "../../errors/AppError";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import Whatsapp from "../../models/Whatsapp";
import saveMediaToFile from "../../helpers/saveMediaFile";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import { downloadMedia } from "./EvoHubProvider";

/**
 * Conteúdo das mensagens RECEBIDAS no número oficial (EvoHub), 18/12/2026.
 *
 *  - Mídia (foto, vídeo, áudio, documento, figurinha): baixada na hora e
 *    salva em /public, como no QR Code. Se o download falhar, a mensagem fica
 *    com a referência da Meta (válida por 7 dias) e a tela mostra "Baixar
 *    mídia" para tentar de novo.
 *  - revoke (cliente apagou a mensagem): marca a original como apagada, em vez
 *    de criar "[tipo 'revoke' ainda nao tratado]".
 *  - reaction, contacts, location, unsupported, system, order e outros: texto
 *    legível na conversa.
 */

export const EVOHUB_MEDIA_KINDS = [
  "image",
  "video",
  "audio",
  "document",
  "sticker"
];

export interface EvoHubMediaRef {
  id: string;
  kind: string;
  mime?: string;
  filename?: string;
  error?: string;
}

export interface InboundContent {
  body: string;
  mediaType: string;
  mediaUrl?: string | null;
  dataJson?: string | null;
  // eventos que não viram mensagem nova
  revokeOf?: string | null;
  reaction?: { targetId: string | null; emoji: string } | null;
  skip?: boolean;
}

/** mediaType que a tela entende (o mesmo padrão do QR Code). */
const displayType = (kind: string, mimetype?: string) => {
  if (kind === "document") return "application";
  if (kind === "sticker") return "image";
  if (kind === "audio" || kind === "video" || kind === "image") return kind;
  return String(mimetype || "application").split("/")[0] || "application";
};

/** dataJson no formato que a tela já usa para documento e figurinha. */
const dataJsonFor = (ref: EvoHubMediaRef, caption?: string) => {
  const base: any = { evohubMedia: ref };
  if (ref.kind === "document") {
    base.message = {
      documentMessage: {
        fileName: ref.filename || "documento",
        mimetype: ref.mime || "application/octet-stream",
        caption: caption || undefined
      }
    };
  }
  if (ref.kind === "sticker")
    base.message = { stickerMessage: { mimetype: ref.mime || "image/webp" } };
  return JSON.stringify(base);
};

const safeName = (s: string) =>
  String(s || "")
    .replace(/[\\/:*?"<>|]+/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

/** Baixa e salva a mídia. Devolve o caminho em /public ou lança erro. */
export async function fetchAndSave(
  whatsapp: Whatsapp,
  ticket: Ticket,
  ref: EvoHubMediaRef
): Promise<string> {
  const media = await downloadMedia(whatsapp, ref.id);
  const mimetype = (ref.mime || media.mimetype || "application/octet-stream")
    .split(";")[0]
    .trim();
  // áudio de voz do WhatsApp é audio/ogg (opus): ".ogg" toca em todo navegador
  const ext =
    mimetype === "audio/ogg"
      ? "ogg"
      : mime.extension(mimetype) || (ref.kind === "audio" ? "ogg" : "bin");
  const filename =
    safeName(ref.filename || "") || `${ref.kind}-${ref.id}.${ext}`;
  return saveMediaToFile(
    { data: media.data, mimetype, filename },
    { destination: ticket }
  );
}

const mapsLink = (lat: any, lng: any) =>
  `https://maps.google.com/?q=${lat},${lng}`;

/** Converte a mensagem da Cloud API no que o ticketz grava. */
export async function buildInboundContent(
  whatsapp: Whatsapp,
  ticket: Ticket,
  msg: any
): Promise<InboundContent> {
  const type = String(msg?.type || "");
  if (EVOHUB_MEDIA_KINDS.includes(type)) {
    const m = msg[type] || {};
    const ref: EvoHubMediaRef = {
      id: String(m.id || ""),
      kind: type,
      mime: m.mime_type || undefined,
      filename: type === "document" ? m.filename || undefined : undefined
    };
    const caption = m.caption || "";
    const body =
      type === "document"
        ? caption || ref.filename || "📎 Documento"
        : caption || (type === "sticker" ? "" : "");
    let mediaUrl: string | null = null;
    if (ref.id) {
      try {
        mediaUrl = await fetchAndSave(whatsapp, ticket, ref);
      } catch (err: any) {
        ref.error = String(err?.message || err).slice(0, 300);
        logger.warn(
          `[EvoHub] mídia ${type} não baixada (ticket=${ticket.id}): ${ref.error}`
        );
      }
    }
    return {
      body,
      mediaType: displayType(type, ref.mime),
      mediaUrl,
      dataJson: dataJsonFor(ref, caption)
    };
  }
  switch (type) {
    case "text":
      return { body: msg.text?.body || "", mediaType: "chat" };
    case "button":
      return {
        body: msg.button?.text || msg.button?.payload || "",
        mediaType: "chat"
      };
    case "interactive": {
      const i = msg.interactive || {};
      let body = i.button_reply?.title || i.list_reply?.title || "";
      if (!body && i.nfm_reply) {
        let resp = "";
        try {
          const parsed = JSON.parse(i.nfm_reply.response_json || "{}");
          resp = Object.entries(parsed)
            .filter(([k]) => k !== "flow_token")
            .map(([k, v]) => `${k}: ${v}`)
            .join("\n");
        } catch (e) {
          resp = "";
        }
        body = `📝 ${i.nfm_reply.body || "Formulário respondido"}${resp ? `\n${resp}` : ""}`;
      }
      return { body, mediaType: "chat" };
    }
    case "location": {
      const l = msg.location || {};
      const name = [l.name, l.address].filter(Boolean).join(" — ");
      return {
        body: `📍 ${name ? `${name}\n` : "Localização: "}${mapsLink(l.latitude, l.longitude)}`,
        mediaType: "chat"
      };
    }
    case "contacts": {
      const list = (msg.contacts || []).map((c: any) => {
        const name =
          c.name?.formatted_name ||
          [c.name?.first_name, c.name?.last_name].filter(Boolean).join(" ") ||
          "Contato";
        const phones = (c.phones || [])
          .map((p: any) => p.phone || p.wa_id)
          .filter(Boolean)
          .join(", ");
        return `📇 ${name}${phones ? ` — ${phones}` : ""}`;
      });
      return { body: list.join("\n") || "📇 Contato", mediaType: "chat" };
    }
    case "reaction": {
      const r = msg.reaction || {};
      if (!r.emoji)
        return { body: "", mediaType: "reactionMessage", skip: true };
      return {
        body: r.emoji,
        mediaType: "reactionMessage",
        reaction: { targetId: r.message_id || null, emoji: r.emoji }
      };
    }
    case "revoke":
    case "deleted": {
      const r = msg.revoke || msg.revoked || msg.deleted || {};
      const target =
        r.id ||
        r.message_id ||
        r.original_message_id ||
        r.key?.id ||
        msg.context?.id ||
        null;
      return { body: "", mediaType: "chat", revokeOf: target, skip: true };
    }
    case "unsupported": {
      const title = msg.errors?.[0]?.title || msg.errors?.[0]?.message || "";
      return {
        body: `⚠️ O cliente enviou um tipo de mensagem que o WhatsApp oficial não entrega à plataforma (ex.: enquete, visualização única ou mensagem editada)${title ? ` — ${title}` : ""}. Peça para reenviar de outra forma, se precisar.`,
        mediaType: "chat"
      };
    }
    case "system":
      return {
        body: `ℹ️ ${msg.system?.body || "Aviso do WhatsApp"}`,
        mediaType: "chat"
      };
    case "order":
      return {
        body: `🛒 Pedido do catálogo: ${(msg.order?.product_items || [])
          .map((p: any) => `${p.quantity}x ${p.product_retailer_id}`)
          .join(", ")}${msg.order?.text ? `\n${msg.order.text}` : ""}`,
        mediaType: "chat"
      };
    case "request_welcome":
      return { body: "", mediaType: "chat", skip: true };
    default:
      logger.warn(
        `[EvoHub] tipo de mensagem não tratado '${type}': ${JSON.stringify(msg).slice(0, 600)}`
      );
      return {
        body: `[mensagem do tipo "${type || "desconhecido"}"]`,
        mediaType: "chat"
      };
  }
}

/** Cliente apagou a mensagem (revoke): marca a original como apagada. */
export async function applyRevoke(
  companyId: number,
  targetId: string | null,
  raw: any
): Promise<boolean> {
  if (!targetId) {
    logger.info(
      `[EvoHub] mensagem apagada pelo cliente, sem referência da original: ${JSON.stringify(raw).slice(0, 400)}`
    );
    return false;
  }
  const message = await Message.findOne({
    where: { id: targetId, companyId },
    include: ["contact", "ticket"]
  });
  if (!message) {
    logger.info(
      `[EvoHub] mensagem apagada pelo cliente (${targetId}) não está na plataforma`
    );
    return false;
  }
  await message.update({ isDeleted: true });
  try {
    getIO()
      .to(message.ticketId.toString())
      .to(`company-${companyId}-${message.ticket?.status}`)
      .to(`company-${companyId}-notification`)
      .emit(`company-${companyId}-appMessage`, {
        action: "update",
        message,
        ticket: message.ticket,
        contact: message.contact
      });
  } catch (e) {
    // best-effort
  }
  return true;
}

/** Referência da mídia guardada na mensagem (nova ou antiga). */
function refOf(message: Message): EvoHubMediaRef | null {
  try {
    const parsed = message.dataJson ? JSON.parse(message.dataJson) : null;
    if (parsed?.evohubMedia?.id) return parsed.evohubMedia;
  } catch (e) {
    // dataJson de outro formato
  }
  // Mensagens antigas: o id da mídia da Meta foi gravado no mediaUrl.
  const raw = String(message.getDataValue("mediaUrl") || "");
  if (/^\d{6,}$/.test(raw)) {
    const kind =
      message.mediaType === "document"
        ? "document"
        : message.mediaType === "sticker"
          ? "sticker"
          : message.mediaType;
    if (EVOHUB_MEDIA_KINDS.includes(kind))
      return {
        id: raw,
        kind,
        filename: kind === "document" ? message.body || undefined : undefined
      };
  }
  return null;
}

/** "Baixar mídia" na tela: tenta de novo (a Meta guarda por 7 dias). */
export async function retryMessageMedia(companyId: number, messageId: string) {
  const message = await Message.findOne({
    where: { id: messageId, companyId },
    include: ["contact", "ticket"]
  });
  if (!message) throw new AppError("ERR_NO_MESSAGE_FOUND", 404);
  const ref = refOf(message);
  if (!ref) throw new AppError("ERR_MEDIA_NOT_RETRYABLE", 400);
  const ticket = await Ticket.findByPk(message.ticketId);
  const whatsapp = ticket?.whatsappId
    ? await Whatsapp.findByPk(ticket.whatsappId)
    : null;
  if (!ticket || !whatsapp || whatsapp.channel !== "whatsapp_oficial")
    throw new AppError("ERR_MEDIA_NOT_RETRYABLE", 400);
  let mediaUrl: string;
  try {
    mediaUrl = await fetchAndSave(whatsapp, ticket, ref);
  } catch (err: any) {
    const msg = String(err?.message || err);
    logger.warn(`[EvoHub] nova tentativa da mídia ${ref.id} falhou: ${msg}`);
    throw new AppError(`ERR_MEDIA_DOWNLOAD_FAILED`, 502);
  }
  delete ref.error;
  await message.update({
    mediaUrl,
    mediaType: displayType(ref.kind, ref.mime),
    dataJson: dataJsonFor(
      ref,
      ref.kind === "document" ? undefined : message.body
    )
  });
  await message.reload({ include: ["contact", "ticket"] });
  try {
    getIO()
      .to(message.ticketId.toString())
      .emit(`company-${companyId}-appMessage`, {
        action: "update",
        message,
        ticket: message.ticket,
        contact: message.contact
      });
  } catch (e) {
    // best-effort
  }
  return message;
}
