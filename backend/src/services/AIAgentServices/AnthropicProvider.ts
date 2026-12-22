import axios from "axios";
import { logger } from "../../utils/logger";
import {
  acceptsForcedTool,
  isLegacyModel,
  outputLimit
} from "./ClaudeModels";

/**
 * Cliente da API da Anthropic (Claude) — Messages API.
 * https://docs.anthropic.com/en/api/messages
 *
 * Mantém o loop de uso de ferramentas (tool use): envia as mensagens + tools;
 * se o modelo pedir ferramenta (stop_reason = "tool_use"), o chamador executa
 * e devolve o resultado; repetimos até o modelo responder (end_turn) ou bater
 * o limite de passos.
 */

const ANTHROPIC_URL =
  process.env.ANTHROPIC_API_URL || "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";

export interface AnthropicTool {
  name: string;
  description: string;
  input_schema: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface AnthropicMessage {
  role: "user" | "assistant";
  content: any; // string | content blocks[]
}

export interface AnthropicCallParams {
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
  system: string;
  messages: AnthropicMessage[];
  tools?: AnthropicTool[];
  workspaceId?: string;
  // ex.: { type: "tool", name: "classificar" } — força a resposta estruturada
  toolChoice?: any;
  timeoutMs?: number;
}

export interface AnthropicResponse {
  stopReason: string;
  content: any[]; // blocks de resposta (text / tool_use)
  raw: any;
}

/** Faz UMA chamada à Messages API e devolve o conteúdo bruto + stop_reason. */
export async function callMessages(
  params: AnthropicCallParams
): Promise<AnthropicResponse> {
  const {
    apiKey,
    model,
    maxTokens,
    temperature,
    system,
    messages,
    tools,
    workspaceId,
    toolChoice,
    timeoutMs
  } = params;

  if (!apiKey) {
    throw new Error("[Agente IA] chave da API da Anthropic ausente");
  }

  const body: any = {
    model,
    max_tokens: outputLimit(model, maxTokens),
    messages
  };
  // Modelos novos recusam temperature (22/12/2026).
  if (isLegacyModel(model))
    body.temperature = temperature === undefined ? 0.7 : Number(temperature);
  if (system) body.system = system;
  if (tools && tools.length) body.tools = tools;
  if (toolChoice && tools && tools.length) {
    if (acceptsForcedTool(model)) body.tool_choice = toolChoice;
    else if (toolChoice.name)
      body.system = `${system || ""}\n\nResponda SEMPRE chamando a ferramenta ${toolChoice.name}, sem escrever texto.`.trim();
  }

  const headers: Record<string, string> = {
    "x-api-key": apiKey,
    "anthropic-version": ANTHROPIC_VERSION,
    "content-type": "application/json"
  };
  // Necessário quando a key é da organização (não escopada a um workspace).
  if (workspaceId) {
    headers["anthropic-workspace-id"] = workspaceId;
  }

  const { data } = await axios.post(ANTHROPIC_URL, body, {
    headers,
    timeout: timeoutMs || 60000
  });

  return {
    stopReason: data?.stop_reason,
    content: data?.content || [],
    raw: data
  };
}

/**
 * Histórico sem blocos de ferramenta nem de pensamento, para uma chamada final
 * sem ferramentas: a API recusa esses blocos quando as ferramentas ou as
 * instruções mudam. O que foi consultado vira texto; as fotos continuam.
 */
export function plainHistory(messages: AnthropicMessage[]): AnthropicMessage[] {
  const out: AnthropicMessage[] = [];
  messages.forEach(m => {
    if (typeof m.content === "string") {
      out.push(m);
      return;
    }
    const blocks: any[] = Array.isArray(m.content) ? m.content : [];
    const content = blocks
      .map(b => {
        if (b?.type === "text" && b.text) return { type: "text", text: b.text };
        if (b?.type === "image") return b;
        if (b?.type === "tool_use")
          return { type: "text", text: `[consultei ${b.name}]` };
        if (b?.type === "tool_result")
          return {
            type: "text",
            text: `[resultado da consulta, não é fala do cliente] ${
              typeof b.content === "string"
                ? b.content
                : JSON.stringify(b.content)
            }`
          };
        return null;
      })
      .filter(Boolean);
    if (content.length) out.push({ role: m.role, content });
  });
  return out;
}

/** Extrai o texto final (concatena todos os blocos de texto da resposta). */
export function extractText(content: any[]): string {
  if (!Array.isArray(content)) return "";
  return content
    .filter(b => b?.type === "text" && b.text)
    .map(b => b.text)
    .join("\n")
    .trim();
}

/** Extrai os pedidos de ferramenta (blocos tool_use) da resposta. */
export function extractToolUses(
  content: any[]
): Array<{ id: string; name: string; input: any }> {
  if (!Array.isArray(content)) return [];
  return content
    .filter(b => b?.type === "tool_use")
    .map(b => ({ id: b.id, name: b.name, input: b.input || {} }));
}

/** Normaliza erros da API num texto curto e seguro (sem vazar a chave). */
export function describeAnthropicError(err: any): string {
  const apiMsg =
    err?.response?.data?.error?.message ||
    err?.response?.data?.message ||
    err?.message;
  const status = err?.response?.status;
  logger.error(
    `[Agente IA] erro Anthropic status=${status || "?"}: ${apiMsg || "desconhecido"}`
  );
  return apiMsg || "erro ao chamar a API da Anthropic";
}
