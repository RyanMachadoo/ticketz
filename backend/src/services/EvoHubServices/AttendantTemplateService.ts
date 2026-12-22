import AppError from "../../errors/AppError";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import { canSeeTicket, getAccess } from "../AccessServices/AccessService";
import { logger } from "../../utils/logger";
import CreateMessageService from "../MessageServices/CreateMessageService";
import * as EvoHubProvider from "./EvoHubProvider";
import { isOfficial } from "./MetaWindowService";

/**
 * Template enviado pelo ATENDENTE, de dentro da conversa (22/12/2026, validado
 * com o Ryan). Serve para retomar o contato quando a janela de 24h fechou.
 *
 * Quem pode: o atendente usa só os templates liberados na conexão
 * (Whatsapp.attendantTemplates); o admin usa qualquer um aprovado.
 *
 * Ficam de fora os que não fazem sentido na conversa: carrossel (é da
 * campanha), autenticação (código) e botões que exigem dados de outro sistema.
 */

const up = (v: any) => String(v || "").toUpperCase();
const MEDIA_FORMATS = ["IMAGE", "VIDEO", "DOCUMENT"];
const BLOCKED_BUTTONS = ["COPY_CODE", "OTP", "FLOW", "CATALOG", "MPM", "SPM"];

/** Variáveis do texto, na ordem: {{1}}, {{2}} ou {{nome}} (sem repetir). */
export function placeholders(text: string): string[] {
  const out: string[] = [];
  const found: string[] = String(text || "").match(/{{\s*[\w]+\s*}}/g) || [];
  found.forEach(m => {
    const key = m.replace(/[{}\s]/g, "");
    if (!out.includes(key)) out.push(key);
  });
  return out.every(k => /^\d+$/.test(k))
    ? out.sort((a, b) => Number(a) - Number(b))
    : out;
}

export interface TemplateField {
  key: string; // header:1 | body:1 | button:0
  part: "header" | "body" | "button";
  name: string; // "1", "nome"...
  example: string;
  label?: string; // texto do botão
}

export interface AttendantTemplate {
  name: string;
  language: string;
  category: string;
  header: string;
  body: string;
  footer: string;
  buttons: string[];
  media: "IMAGE" | "VIDEO" | "DOCUMENT" | null;
  fields: TemplateField[];
}

const exampleOf = (
  comp: any,
  kind: "header" | "body",
  name: string,
  i: number
) => {
  const ex = comp?.example || {};
  const named = ex[`${kind}_text_named_params`];
  if (Array.isArray(named)) {
    return String(
      named.find((n: any) => n?.param_name === name)?.example || ""
    );
  }
  const list = ex[`${kind}_text`];
  const row = Array.isArray(list?.[0]) ? list[0] : list;
  return String(row?.[i] ?? "");
};

/** O que a tela precisa para montar o envio, ou null se não dá para usar. */
export function describeTemplate(tpl: any): AttendantTemplate | null {
  const comps: any[] = Array.isArray(tpl?.components) ? tpl.components : [];
  const get = (type: string) => comps.find(c => up(c?.type) === type);
  if (
    up(tpl?.status) !== "APPROVED" ||
    up(tpl?.category) === "AUTHENTICATION"
  ) {
    return null;
  }
  if (get("CAROUSEL") || get("LIMITED_TIME_OFFER")) return null;
  const header = get("HEADER");
  const body = get("BODY");
  const format = header ? up(header.format) || "TEXT" : "";
  if (header && format !== "TEXT" && !MEDIA_FORMATS.includes(format))
    return null;
  const buttons: any[] = Array.isArray(get("BUTTONS")?.buttons)
    ? get("BUTTONS").buttons
    : [];
  if (buttons.some(b => BLOCKED_BUTTONS.includes(up(b?.type)))) return null;

  const fields: TemplateField[] = [];
  if (format === "TEXT") {
    placeholders(header.text).forEach((name, i) =>
      fields.push({
        key: `header:${name}`,
        part: "header",
        name,
        example: exampleOf(header, "header", name, i)
      })
    );
  }
  placeholders(body?.text).forEach((name, i) =>
    fields.push({
      key: `body:${name}`,
      part: "body",
      name,
      example: exampleOf(body, "body", name, i)
    })
  );
  buttons.forEach((b, index) => {
    if (up(b?.type) === "URL" && placeholders(b?.url).length) {
      fields.push({
        key: `button:${index}`,
        part: "button",
        name: String(index),
        example: String(
          (Array.isArray(b.example) ? b.example[0] : b.example) || ""
        ),
        label: String(b?.text || "")
      });
    }
  });
  return {
    name: tpl.name,
    language: tpl.language,
    category: up(tpl.category),
    header: format === "TEXT" ? String(header.text || "") : "",
    body: String(body?.text || ""),
    footer: String(get("FOOTER")?.text || ""),
    buttons: buttons.map(b => String(b?.text || "")).filter(Boolean),
    media: MEDIA_FORMATS.includes(format) ? (format as any) : null,
    fields
  };
}

/** Normaliza a lista de templates liberados salva na conexão. */
export function sanitizeAttendantTemplates(
  input: any
): { name: string; language: string }[] {
  const seen = new Set<string>();
  return (Array.isArray(input) ? input : [])
    .map((t: any) => ({
      name: String(t?.name || "").trim(),
      language: String(t?.language || "").trim()
    }))
    .filter(t => {
      const key = `${t.name}|${t.language}`;
      if (!t.name || !t.language || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/** Ticket + conexão oficial, conferindo se o usuário pode mexer na conversa. */
async function loadTicket(
  companyId: number,
  userId: number,
  ticketId: number
): Promise<{ ticket: Ticket; conn: Whatsapp; user: User }> {
  const ticket = await Ticket.findOne({
    where: { id: ticketId, companyId },
    include: ["contact"]
  });
  if (!ticket) throw new AppError("ERR_NO_TICKET_FOUND", 404);
  const user = await User.findByPk(userId);
  if (!user || !(await canSeeTicket(await getAccess(userId), ticket.id))) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const conn = await Whatsapp.findByPk(ticket.whatsappId);
  if (!isOfficial(conn))
    throw new AppError("ERR_WAAPI_NOT_OFFICIAL_CHANNEL", 400);
  return { ticket, conn, user };
}

async function usableTemplates(
  conn: Whatsapp,
  user: User
): Promise<{ raw: any; info: AttendantTemplate }[]> {
  let raw: any[];
  try {
    raw = await EvoHubProvider.getTemplates(conn);
  } catch (err: any) {
    logger.warn(`[Template] lista da conexão ${conn.id}: ${err?.message}`);
    throw new AppError("ERR_WA_TEMPLATES_UNAVAILABLE", 400);
  }
  const allowed = new Set(
    sanitizeAttendantTemplates(conn.attendantTemplates).map(
      t => `${t.name}|${t.language}`
    )
  );
  return raw
    .map(t => ({ raw: t, info: describeTemplate(t) }))
    .filter(
      x =>
        x.info &&
        (user.profile === "admin" ||
          allowed.has(`${x.info.name}|${x.info.language}`))
    );
}

/** Templates que este usuário pode enviar nesta conversa. */
export async function listForTicket(
  companyId: number,
  userId: number,
  ticketId: number
): Promise<AttendantTemplate[]> {
  const { conn, user } = await loadTicket(companyId, userId, ticketId);
  return (await usableTemplates(conn, user)).map(x => x.info);
}

/** A Meta recusa quebra de linha, tabulação e 4+ espaços dentro da variável. */
const cleanParam = (v: any): string =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim();

const fill = (text: string, part: string, values: Record<string, string>) =>
  String(text || "").replace(
    /{{\s*([\w]+)\s*}}/g,
    (_m, name) => values[`${part}:${name}`] ?? ""
  );

const MEDIA_LABEL: Record<string, string> = {
  IMAGE: "🖼️ [imagem]",
  VIDEO: "🎞️ [vídeo]",
  DOCUMENT: "📎 [documento]"
};
const MEDIA_MIME: Record<string, RegExp> = {
  IMAGE: /^image\/(jpeg|png)$/,
  VIDEO: /^video\/(mp4|3gpp)$/,
  DOCUMENT: /./
};

export interface SendTemplateInput {
  name: string;
  language: string;
  values?: Record<string, string>;
  media?: { path: string; mimetype: string; originalname: string } | null;
}

/** Envia o template e registra a mensagem na própria conversa. */
export async function sendFromTicket(
  companyId: number,
  userId: number,
  ticketId: number,
  input: SendTemplateInput
): Promise<{ id: string }> {
  const { ticket, conn, user } = await loadTicket(companyId, userId, ticketId);
  if (ticket.status !== "open") {
    throw new AppError("ERR_WA_TEMPLATE_TICKET_NOT_OPEN", 400);
  }
  const found = (await usableTemplates(conn, user)).find(
    x => x.info.name === input.name && x.info.language === input.language
  );
  if (!found) throw new AppError("ERR_WA_TEMPLATE_NOT_ALLOWED", 403);
  const { info, raw } = found;

  const values: Record<string, string> = {};
  info.fields.forEach(f => {
    values[f.key] = cleanParam(input.values?.[f.key]);
  });
  if (info.fields.some(f => !values[f.key])) {
    throw new AppError("ERR_WA_TEMPLATE_MISSING_FIELD", 400);
  }
  if (info.media && !input.media) {
    throw new AppError("ERR_WA_TEMPLATE_MISSING_MEDIA", 400);
  }
  if (info.media && !MEDIA_MIME[info.media].test(input.media.mimetype)) {
    throw new AppError("ERR_WA_TEMPLATE_INVALID_MEDIA", 400);
  }

  const named = up(raw?.parameter_format) === "NAMED";
  const textParams = (part: "header" | "body") =>
    info.fields
      .filter(f => f.part === part)
      .map(f => ({
        type: "text",
        ...(named || !/^\d+$/.test(f.name) ? { parameter_name: f.name } : {}),
        text: values[f.key]
      }));

  try {
    const components: any[] = [];
    if (info.media) {
      const kind = info.media.toLowerCase();
      const id = await EvoHubProvider.uploadMedia(
        conn,
        input.media.path,
        input.media.mimetype
      );
      components.push({
        type: "header",
        parameters: [
          {
            type: kind,
            [kind]:
              kind === "document"
                ? { id, filename: input.media.originalname }
                : { id }
          }
        ]
      });
    } else if (textParams("header").length) {
      components.push({ type: "header", parameters: textParams("header") });
    }
    if (textParams("body").length) {
      components.push({ type: "body", parameters: textParams("body") });
    }
    info.fields
      .filter(f => f.part === "button")
      .forEach(f =>
        components.push({
          type: "button",
          sub_type: "url",
          index: f.name,
          parameters: [{ type: "text", text: values[f.key] }]
        })
      );

    const { wamid } = await EvoHubProvider.sendTemplate(
      conn,
      ticket.contact.number,
      info.name,
      info.language,
      components.length ? components : undefined
    );

    const body = [
      info.media
        ? MEDIA_LABEL[info.media]
        : fill(info.header, "header", values),
      fill(info.body, "body", values),
      info.footer,
      info.buttons.map(b => `[ ${b} ]`).join("   ")
    ]
      .filter(Boolean)
      .join("\n\n");
    const id = wamid || `tpl-${ticket.id}-${Date.now()}`;
    await CreateMessageService({
      messageData: {
        id,
        ticketId: ticket.id,
        contactId: ticket.contactId,
        body,
        fromMe: true,
        read: true,
        mediaType: "chat",
        ack: 1,
        channel: conn.channel
      },
      companyId
    });
    await ticket.update({ lastMessage: body.slice(0, 255) });
    logger.info(
      `[Template] '${info.name}' enviado pelo usuário ${userId} na conversa ${ticket.id}`
    );
    return { id };
  } catch (err: any) {
    if (err instanceof AppError) throw err;
    const detail =
      err?.response?.data?.error?.error_data?.details ||
      err?.response?.data?.error?.message ||
      err?.message;
    logger.error(`[Template] envio na conversa ${ticket.id} falhou: ${detail}`);
    throw new AppError("ERR_WA_TEMPLATE_SEND_FAILED", 400);
  }
}
