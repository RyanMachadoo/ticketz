import axios, { AxiosInstance } from "axios";
import FormData from "form-data";
import fs from "fs";
import Whatsapp from "../../models/Whatsapp";
import {
  assertServiceSendAllowed,
  incrementUsage
} from "../UsageServices/UsageService";
import { assertMetaWindowOpen } from "./MetaWindowService";

/**
 * Cliente do proxy oficial EvoHub (Meta Cloud API / Graph v23).
 *
 * O EvoHub é um proxy TRANSPARENTE: tudo depois de /meta/ vai direto pra
 * Graph API da Meta. Ou seja, o corpo das requisições é o padrão da Cloud API;
 * só trocamos a base URL e usamos o "token de canal" no lugar do token da Meta.
 *
 * A config (baseUrl, token, phoneNumberId, wabaId) vem da conexão (model Whatsapp),
 * marcada com channel = "whatsapp_oficial". O token é SEGREDO — nunca logar.
 */

const DEFAULT_BASE_URL = "https://api.evohub.ai/meta";

function client(whatsapp: Whatsapp): AxiosInstance {
  const token = whatsapp.evohubToken;
  if (!token) {
    throw new Error(`[EvoHub] token de canal ausente na conexão ${whatsapp.id}`);
  }
  return axios.create({
    baseURL: whatsapp.evohubBaseUrl || DEFAULT_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
    timeout: 30000
  });
}

export interface EvoHubSendResult {
  wamid: string;
  raw: any;
}

/** Envia mensagem de texto simples (só válido dentro da janela de 24h). */
export async function sendText(
  whatsapp: Whatsapp,
  to: string,
  body: string
): Promise<EvoHubSendResult> {
  // Regra da Meta (22/12/2026): texto livre só dentro da janela de 24h.
  await assertMetaWindowOpen(whatsapp, to);
  // Mensagem de serviço (atendimento): respeita o limite mensal de custo.
  await assertServiceSendAllowed(whatsapp);
  const api = client(whatsapp);
  const { data } = await api.post(`/${whatsapp.evohubPhoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body }
  });
  // Contabiliza só após o envio ter sido aceito.
  await incrementUsage(whatsapp, "service");
  return { wamid: data?.messages?.[0]?.id, raw: data };
}

/**
 * Envia template aprovado (HSM). Necessário pra iniciar conversa ou
 * responder FORA da janela de 24h. Ver getTemplates() pra listar os aprovados.
 */
export async function sendTemplate(
  whatsapp: Whatsapp,
  to: string,
  templateName: string,
  language: string,
  components?: any[]
): Promise<EvoHubSendResult> {
  const api = client(whatsapp);
  const { data } = await api.post(`/${whatsapp.evohubPhoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: language },
      ...(components ? { components } : {})
    }
  });
  return { wamid: data?.messages?.[0]?.id, raw: data };
}

/**
 * Upload de mídia (passo 1). A Cloud API exige 2 passos: sobe o arquivo,
 * pega o media_id, depois envia a mensagem referenciando o id (sendMediaById).
 */
export async function uploadMedia(
  whatsapp: Whatsapp,
  filePath: string,
  mimeType: string
): Promise<string> {
  const api = client(whatsapp);
  const form = new FormData();
  form.append("messaging_product", "whatsapp");
  form.append("type", mimeType);
  form.append("file", fs.createReadStream(filePath), { contentType: mimeType });
  const { data } = await api.post(
    `/${whatsapp.evohubPhoneNumberId}/media`,
    form,
    { headers: form.getHeaders() }
  );
  return data?.id;
}

/** Envia mídia já upada (passo 2), referenciando o media_id. */
export async function sendMediaById(
  whatsapp: Whatsapp,
  to: string,
  mediaId: string,
  kind: "image" | "video" | "audio" | "document",
  caption?: string,
  filename?: string
): Promise<EvoHubSendResult> {
  // Regra da Meta (22/12/2026): mídia livre só dentro da janela de 24h.
  await assertMetaWindowOpen(whatsapp, to);
  // Mídia enviada num atendimento também é mensagem de serviço.
  await assertServiceSendAllowed(whatsapp);
  const api = client(whatsapp);
  const media: any = { id: mediaId };
  if (caption && kind !== "audio") media.caption = caption;
  if (filename && kind === "document") media.filename = filename;
  const { data } = await api.post(`/${whatsapp.evohubPhoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    to,
    type: kind,
    [kind]: media
  });
  await incrementUsage(whatsapp, "service");
  return { wamid: data?.messages?.[0]?.id, raw: data };
}

/** Resolve o media_id recebido num link temporário de download (pra baixar mídia recebida). */
export async function getMediaUrl(whatsapp: Whatsapp, mediaId: string): Promise<string> {
  const api = client(whatsapp);
  const { data } = await api.get(`/${mediaId}`);
  return data?.url;
}

/**
 * Baixa uma mídia RECEBIDA (18/12/2026). A Cloud API devolve o link temporário
 * (5 min) em GET /{media_id}; o download exige o mesmo token. Tentativas:
 *  1) o link devolvido, com o token de canal;
 *  2) o mesmo caminho passando pelo proxy do EvoHub (quando o link aponta
 *     direto para a Meta e o token de canal não vale lá).
 * Cada tentativa vai para o log com o status, para diagnóstico.
 */
export async function downloadMedia(
  whatsapp: Whatsapp,
  mediaId: string
): Promise<{ data: Buffer; mimetype: string; size: number }> {
  const api = client(whatsapp);
  const { data: meta } = await api.get(`/${mediaId}`);
  const url: string = meta?.url;
  const mimetype: string = String(meta?.mime_type || "application/octet-stream");
  if (!url) throw new Error(`mídia ${mediaId} sem url`);
  const base = (whatsapp.evohubBaseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const attempts: string[] = [url];
  try {
    const u = new URL(url);
    const b = new URL(base);
    if (u.host !== b.host) attempts.push(`${base}${u.pathname}${u.search}`);
  } catch (e) {
    // url relativa ou estranha: só a primeira tentativa
  }
  const errors: string[] = [];
  // eslint-disable-next-line no-restricted-syntax
  for (const target of attempts) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const res = await axios.get(target, {
        responseType: "arraybuffer",
        headers: { Authorization: `Bearer ${whatsapp.evohubToken}` },
        timeout: 60000,
        maxContentLength: 100 * 1024 * 1024
      });
      const buf = Buffer.from(res.data);
      const ct = String(res.headers?.["content-type"] || "");
      if (!buf.length || /json|html/.test(ct)) {
        errors.push(`${new URL(target).host}: resposta sem arquivo (${ct || "vazia"})`);
        // eslint-disable-next-line no-continue
        continue;
      }
      return { data: buf, mimetype, size: buf.length };
    } catch (err: any) {
      let host = target;
      try {
        host = new URL(target).host;
      } catch (e) {
        // ignora
      }
      errors.push(`${host}: ${err?.response?.status ? `HTTP ${err.response.status}` : err?.code || err?.message}`);
    }
  }
  throw new Error(`download da mídia ${mediaId} falhou (${errors.join("; ")})`);
}

/**
 * Lista templates aprovados na WABA.
 * O endpoint do EvoHub às vezes devolve um erro de TLS intermitente
 * ("tlsv1 unrecognized name" / EPROTO) em alguns nós do balanceador. Então
 * fazemos algumas tentativas com pequeno backoff antes de desistir.
 */
export async function getTemplates(whatsapp: Whatsapp): Promise<any[]> {
  const api = client(whatsapp);
  const maxTries = 4;
  let lastErr: any = null;
  for (let attempt = 1; attempt <= maxTries; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const { data } = await api.get(
        `/${whatsapp.evohubWabaId}/message_templates`,
        { params: { fields: "name,status,category,language,components", limit: 100 } }
      );
      return data?.data || [];
    } catch (err: any) {
      lastErr = err;
      const msg = String(err?.message || "");
      const transient =
        /EPROTO|unrecognized name|ECONNRESET|ETIMEDOUT|socket hang up|EAI_AGAIN/i.test(
          msg
        ) ||
        err?.response?.status === 429 ||
        err?.response?.status >= 500;
      if (!transient || attempt === maxTries) break;
      // eslint-disable-next-line no-await-in-loop
      await new Promise(r => setTimeout(r, 300 * attempt));
    }
  }
  throw lastErr;
}
