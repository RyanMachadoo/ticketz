import { Op } from "sequelize";
import AIAgent from "../../models/AIAgent";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import FlowRun from "../../models/FlowRun";
import { callMessages, extractText, extractToolUses } from "../AIAgentServices/AnthropicProvider";
import { recordTrace } from "../AIAgentServices/AgentTraceService";

/**
 * IA nos fluxos (fase 5). Validado com o Ryan (27/11/2026): cada bloco usa um
 * AGENTE já cadastrado (chave, modelo, prompt/tom e registro de custo dele).
 */

export async function loadAgent(companyId: number, agentId: any): Promise<AIAgent> {
  const agent = await AIAgent.findOne({ where: { id: Number(agentId) || 0, companyId } });
  if (!agent) throw Object.assign(new Error("Agente de IA não encontrado."), { response: { status: 400 } });
  if (!agent.isActive) throw Object.assign(new Error(`Agente "${agent.name}" está desativado.`), { response: { status: 400 } });
  if (!agent.apiKey) throw Object.assign(new Error(`Agente "${agent.name}" sem chave da Anthropic.`), { response: { status: 400 } });
  return agent;
}

interface CallInput {
  run: FlowRun;
  agent: AIAgent;
  kind: string; // classificar | gerar | extrair
  system: string;
  user: string;
  tool?: { name: string; description: string; input_schema: any };
  maxTokens?: number;
  temperature?: number;
}

/** Uma chamada ao modelo + registro de custo (AgentTraces). */
async function call(p: CallInput): Promise<{ text: string; input: any }> {
  const started = Date.now();
  let status = "ok";
  let error = "";
  let inputTokens = 0;
  let outputTokens = 0;
  let text = "";
  let input: any = null;
  try {
    const resp = await callMessages({
      apiKey: p.agent.apiKey,
      model: p.agent.model,
      maxTokens: p.maxTokens || 600,
      temperature: p.temperature ?? 0,
      system: p.system,
      messages: [{ role: "user", content: p.user }],
      tools: p.tool ? [p.tool] : undefined,
      toolChoice: p.tool ? { type: "tool", name: p.tool.name } : undefined,
      workspaceId: p.agent.anthropicWorkspaceId || undefined
    });
    inputTokens = Number(resp.raw?.usage?.input_tokens || 0);
    outputTokens = Number(resp.raw?.usage?.output_tokens || 0);
    text = extractText(resp.content);
    input = p.tool ? extractToolUses(resp.content).find(t => t.name === p.tool!.name)?.input || null : null;
    return { text, input };
  } catch (err: any) {
    status = "error";
    error = err?.response?.data?.error?.message || err?.message || String(err);
    throw err;
  } finally {
    await recordTrace({
      companyId: p.run.companyId,
      ticketId: p.run.ticketId || (null as any),
      agentId: p.agent.id,
      model: p.agent.model,
      inputTokens,
      outputTokens,
      latencyMs: Date.now() - started,
      steps: 1,
      toolCalls: [{ name: `fluxo:${p.kind}`, status: status === "ok" ? "ok" : "error" } as any],
      guardrailEvents: [],
      status,
      finalText: text || (input ? JSON.stringify(input) : ""),
      error
    });
  }
}

const companyContext = (agent: AIAgent) =>
  agent.systemPrompt
    ? `Contexto da empresa e tom de voz (do agente "${agent.name}"):\n${String(agent.systemPrompt).slice(0, 6000)}`
    : "";

/** Classifica um texto numa das categorias (ou "outra"). */
export async function classify(
  run: FlowRun,
  agent: AIAgent,
  text: string,
  categories: { label: string; description?: string }[],
  instructions: string
): Promise<{ index: number; label: string; confidence: number | null; reason: string }> {
  const labels = categories.map(c => String(c.label).trim()).filter(Boolean);
  const system = [
    "Você classifica mensagens de clientes de uma concessionária (WhatsApp).",
    "Escolha UMA categoria da lista. Se nenhuma servir, escolha \"outra\". Não invente categorias.",
    instructions ? `Orientações: ${instructions}` : "",
    "Categorias:",
    ...categories.map(c => `- ${c.label}${c.description ? `: ${c.description}` : ""}`)
  ]
    .filter(Boolean)
    .join("\n");
  const { input } = await call({
    run,
    agent,
    kind: "classificar",
    system,
    user: `Mensagem do cliente:\n"""${text.slice(0, 4000)}"""`,
    maxTokens: 300,
    tool: {
      name: "classificar",
      description: "Registra a categoria escolhida para a mensagem.",
      input_schema: {
        type: "object",
        properties: {
          categoria: { type: "string", enum: [...labels, "outra"] },
          confianca: { type: "number", description: "0 a 1" },
          motivo: { type: "string", description: "uma frase curta" }
        },
        required: ["categoria"]
      }
    }
  });
  const label = String(input?.categoria || "outra");
  const index = labels.findIndex(l => l === label);
  return {
    index,
    label: index >= 0 ? labels[index] : "outra",
    confidence: typeof input?.confianca === "number" ? input.confianca : null,
    reason: String(input?.motivo || "").slice(0, 300)
  };
}

/** Escreve uma mensagem de WhatsApp a partir das instruções (já com variáveis). */
export async function generate(run: FlowRun, agent: AIAgent, instructions: string, maxChars: number): Promise<string> {
  const limit = Math.max(80, Math.min(2000, Number(maxChars) || 600));
  const system = [
    companyContext(agent),
    "Tarefa: escreva UMA mensagem de WhatsApp para o cliente, em português do Brasil.",
    `Regras: no máximo ${limit} caracteres; tom cordial e direto; não invente preços, prazos ou condições que não estejam nas instruções; não use markdown; responda SÓ com o texto da mensagem.`
  ]
    .filter(Boolean)
    .join("\n\n");
  const { text } = await call({
    run,
    agent,
    kind: "gerar",
    system,
    user: instructions.slice(0, 8000),
    maxTokens: Math.ceil(limit / 2) + 200,
    temperature: Number(agent.temperature ?? 0.7)
  });
  const clean = text.replace(/^["“]|["”]$/g, "").trim();
  if (!clean) throw new Error("A IA não devolveu texto.");
  return clean.length > limit ? `${clean.slice(0, limit - 1).trimEnd()}…` : clean;
}

export interface ExtractField {
  key: string;
  label?: string;
  type?: "text" | "number" | "boolean";
  description?: string;
}

/** Extrai campos de um texto/conversa. Campo não encontrado fica de fora. */
export async function extract(
  run: FlowRun,
  agent: AIAgent,
  text: string,
  fields: ExtractField[],
  instructions: string
): Promise<Record<string, any>> {
  const properties: Record<string, any> = {};
  fields.forEach(f => {
    properties[f.key] = {
      type: f.type === "number" ? "number" : f.type === "boolean" ? "boolean" : "string",
      description: [f.label, f.description].filter(Boolean).join(" — ") || f.key
    };
  });
  const { input } = await call({
    run,
    agent,
    kind: "extrair",
    system: [
      "Você extrai informações de conversas de clientes de uma concessionária.",
      "Preencha SÓ o que o cliente disse de forma clara. Se não souber, deixe o campo de fora. Nunca invente.",
      instructions ? `Orientações: ${instructions}` : ""
    ]
      .filter(Boolean)
      .join("\n"),
    user: `Texto:\n"""${text.slice(0, 12000)}"""`,
    maxTokens: 600,
    tool: {
      name: "registrar_dados",
      description: "Registra os dados extraídos.",
      input_schema: { type: "object", properties }
    }
  });
  const out: Record<string, any> = {};
  fields.forEach(f => {
    const v = input?.[f.key];
    if (v === undefined || v === null || v === "") return;
    if (f.type === "number") {
      const n = typeof v === "number" ? v : Number(String(v).replace(/\./g, "").replace(",", "."));
      if (Number.isFinite(n)) out[f.key] = n;
    } else if (f.type === "boolean") out[f.key] = v === true || /^(sim|true|1)$/i.test(String(v));
    else out[f.key] = String(v).slice(0, 500);
  });
  return out;
}

/** Últimas mensagens da conversa do cliente (texto corrido, mais antigas primeiro). */
export async function conversationText(run: FlowRun, contactId: number, limit = 20): Promise<string> {
  const where: any = { contactId, companyId: run.companyId, body: { [Op.ne]: "" } };
  const rows = await Message.findAll({
    where,
    include: [{ model: Ticket, attributes: ["id"], required: true }],
    attributes: ["body", "fromMe", "createdAt"],
    order: [["createdAt", "DESC"]],
    limit
  });
  return rows
    .reverse()
    .map(m => `${m.fromMe ? "Empresa" : "Cliente"}: ${String(m.body || "").slice(0, 600)}`)
    .join("\n");
}
