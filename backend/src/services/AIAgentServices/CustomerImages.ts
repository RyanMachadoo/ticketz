import fs from "fs";
import path from "path";
import Message from "../../models/Message";
import { getPublicPath } from "../../helpers/GetPublicPath";
import { logger } from "../../utils/logger";
import { AnthropicMessage } from "./AnthropicProvider";

/**
 * Fotos do cliente para a IA (22/12/2026). O Claude lê imagem direto, então as
 * fotos da ÚLTIMA vez que o cliente falou vão junto da mensagem. As antigas
 * ficam só como texto, para não reenviar imagem a cada resposta.
 */

const MAX_IMAGES = 4;
const MAX_BYTES = 3.5 * 1024 * 1024; // em base64 fica abaixo de 5 MB

/** Tipo real pelo conteúdo do arquivo (a extensão pode mentir). */
export function imageType(buf: Buffer): string | null {
  const hex = buf.subarray(0, 4).toString("hex");
  if (hex.startsWith("ffd8ff")) return "image/jpeg";
  if (hex === "89504e47") return "image/png";
  if (hex === "47494638") return "image/gif";
  if (
    buf.subarray(0, 4).toString("latin1") === "RIFF" &&
    buf.subarray(8, 12).toString("latin1") === "WEBP"
  )
    return "image/webp";
  return null;
}

const isSticker = (m: Message) => /stickerMessage/.test(m.dataJson || "");

/** Lê o arquivo salvo em public/. Link externo ou fora da pasta: ignora. */
async function readImage(m: Message): Promise<any | null> {
  const rel = String(m.getDataValue("mediaUrl" as any) || "");
  if (!rel || /^https?:/i.test(rel)) return null;
  const root = getPublicPath();
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep)) return null;
  const { size } = await fs.promises.stat(file);
  if (size > MAX_BYTES) return null;
  const buf = await fs.promises.readFile(file);
  const type = imageType(buf);
  if (!type) return null;
  return {
    type: "image",
    source: { type: "base64", media_type: type, data: buf.toString("base64") }
  };
}

/** Fotos enviadas na última fala do cliente (da mais antiga à mais nova). */
export async function lastCustomerImages(
  ticketId: number,
  companyId: number
): Promise<any[]> {
  const recent = await Message.findAll({
    where: { ticketId, companyId },
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"]
    ],
    limit: 15
  });
  // pula avisos automáticos enviados depois da mensagem do cliente
  const start = recent.findIndex(m => !m.fromMe);
  if (start < 0) return [];
  const block: Message[] = [];
  for (let i = start; i < recent.length && !recent[i].fromMe; i += 1)
    block.unshift(recent[i]);
  const photos = block
    .filter(m => m.mediaType === "image" && !m.isDeleted && !isSticker(m))
    .slice(-MAX_IMAGES);
  const out = await Promise.all(
    photos.map(m =>
      readImage(m).catch(err => {
        logger.warn(`[Agente IA] foto ${m.id} não lida: ${err?.message}`);
        return null;
      })
    )
  );
  return out.filter(Boolean);
}

/** Coloca as fotos na última mensagem do cliente. */
export function withImages(
  messages: AnthropicMessage[],
  images: any[]
): AnthropicMessage[] {
  if (!images.length) return messages;
  let i = messages.length - 1;
  while (i >= 0 && messages[i].role !== "user") i -= 1;
  if (i < 0 || typeof messages[i].content !== "string") return messages;
  const out = messages.slice();
  out[i] = {
    role: "user",
    content: [...images, { type: "text", text: messages[i].content }]
  };
  return out;
}
