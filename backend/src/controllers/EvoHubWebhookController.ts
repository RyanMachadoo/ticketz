import { Request, Response } from "express";
import { logger } from "../utils/logger";
import {
  addEvoHubInboundJob,
  processEvoHubPayload
} from "../queues/EvoHubInboundQueue";

const ENQUEUE_TIMEOUT_MS = 5000;

/** Resumo do envelope para o log: quantas mensagens/status vieram. */
function summarize(body: any): string {
  const changes =
    body?.entry?.flatMap((e: any) => e?.changes || []) ?? [];
  let messages = 0;
  let statuses = 0;
  const types = new Set<string>();
  changes.forEach((c: any) => {
    messages += (c?.value?.messages || []).length;
    statuses += (c?.value?.statuses || []).length;
    (c?.value?.messages || []).forEach((m: any) => types.add(m?.type));
    (c?.value?.statuses || []).forEach((st: any) => types.add(`status:${st?.status}`));
  });
  if (!changes.length) return "sem 'entry/changes' (formato inesperado)";
  return `${messages} mensagem(ns), ${statuses} status [${Array.from(types).join(", ")}]`;
}

/**
 * Valida o token que VOCÊ cadastra no painel do EvoHub para este webhook.
 * Aceita o token de 3 formas (o EvoHub pode enviar de qualquer uma):
 *   - query string:  ?token=SEU_TOKEN
 *   - header:        x-webhook-token: SEU_TOKEN
 *   - Authorization: Bearer SEU_TOKEN
 * Compara com a env EVOHUB_WEBHOOK_TOKEN. Se a env estiver vazia, não valida
 * (útil só em ambiente de teste — em produção, sempre preencha).
 */
function tokenIsValid(req: Request): boolean {
  const expected = process.env.EVOHUB_WEBHOOK_TOKEN;
  if (!expected) return true;

  const fromQuery = req.query.token as string | undefined;
  const fromHeader = req.headers["x-webhook-token"] as string | undefined;
  const auth = req.headers.authorization as string | undefined;
  const fromBearer = auth?.startsWith("Bearer ") ? auth.slice(7) : undefined;

  return [fromQuery, fromHeader, fromBearer].includes(expected);
}

/**
 * GET /webhooks/evohub/:whatsappId
 * Handshake de verificação, caso o EvoHub repasse o verify challenge da Meta.
 * Configure o verify token em env: EVOHUB_VERIFY_TOKEN.
 */
export const verify = (req: Request, res: Response): Response => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.EVOHUB_VERIFY_TOKEN) {
    return res.status(200).send(challenge as string);
  }
  // Aberto no navegador (sem parâmetros da Meta): confirma que a URL chega no
  // backend. Ajuda a diagnosticar domínio/proxy errado.
  if (!mode) {
    logger.info(
      `[EvoHub] GET de diagnóstico na URL do webhook da conexão ${req.params.whatsappId}`
    );
    return res
      .status(200)
      .send(
        `OK: webhook do EvoHub ativo para a conexão ${req.params.whatsappId}.`
      );
  }
  logger.warn(
    `[EvoHub] verificação recusada (conexão ${req.params.whatsappId}): verify token diferente de EVOHUB_VERIFY_TOKEN.`
  );
  return res.sendStatus(403);
};

/**
 * POST /webhooks/evohub/:whatsappId
 * REGRA DE OURO: responde 200 IMEDIATAMENTE e processa em fila (Bull).
 * Nunca segurar a resposta gravando no banco — o EvoHub conta como falha e
 * desativa o webhook após 20 falhas seguidas (aviso por e-mail em 10/20).
 */
export const webhook = async (req: Request, res: Response): Promise<Response> => {
  const { whatsappId } = req.params;

  if (!tokenIsValid(req)) {
    logger.warn(
      `[EvoHub] webhook RECUSADO (401) na conexão ${whatsappId}: token diferente de EVOHUB_WEBHOOK_TOKEN. Confira o token cadastrado no painel do EvoHub (query ?token=, header x-webhook-token ou Bearer).`
    );
    return res.sendStatus(401);
  }

  const payload = req.body;
  logger.info(
    `[EvoHub] webhook recebido na conexão ${whatsappId}: ${summarize(payload)}`
  );

  // REGRA DE OURO: responde 200 ANTES de qualquer trabalho. Se o Redis estiver
  // fora, o "add" da fila pode travar — e o EvoHub desativa o webhook após 20
  // falhas seguidas. Por isso o enfileiramento roda depois da resposta.
  res.sendStatus(200);

  const data = { whatsappId: Number(whatsappId), payload };
  try {
    await Promise.race([
      addEvoHubInboundJob(data),
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error(`timeout de ${ENQUEUE_TIMEOUT_MS}ms`)),
          ENQUEUE_TIMEOUT_MS
        )
      )
    ]);
  } catch (err: any) {
    // Fila indisponível: processa direto para não perder a mensagem.
    logger.error(
      `[EvoHub] fila indisponível (${err?.message}) — processando direto o evento da conexão ${whatsappId}.`
    );
    processEvoHubPayload(data).catch((e: any) =>
      logger.error(
        `[EvoHub] FALHA ao processar direto o evento da conexão ${whatsappId}: ${e?.message}`
      )
    );
  }
  return res;
};
