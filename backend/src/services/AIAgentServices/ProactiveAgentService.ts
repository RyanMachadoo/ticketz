import AIAgent from "../../models/AIAgent";
import Contact from "../../models/Contact";
import CrmDeal from "../../models/CrmDeal";
import CrmPipeline from "../../models/CrmPipeline";
import CrmStage from "../../models/CrmStage";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";
import FindOrCreateTicketService from "../TicketServices/FindOrCreateTicketService";
import { getOwner, assignTicketTo } from "../WalletServices/WalletService";
import {
  prettyPhone,
  sendTeamNotice
} from "../TeamNotifyServices/TeamNotifyService";
import { renderTemplateText } from "../CampaignService/renderTemplate";
import {
  AnthropicMessage,
  callMessages,
  describeAnthropicError,
  extractText,
  extractToolUses
} from "./AnthropicProvider";
import {
  AgentToolContext,
  buildAnthropicTools,
  executeTool,
  findToolDef,
  MEMORY_TOOL_NAME,
  ESTOQUE_TOOL_NAME
} from "./AgentToolRunner";
import { loadMemory, formatMemoryForPrompt } from "./AgentMemoryService";
import { countChunks } from "./AgentKnowledgeService";
import { normalizeGuardrails, checkToolCall } from "./AgentGuardrails";
import { recordTrace, TraceToolCall } from "./AgentTraceService";
import {
  buildSystemTools,
  isSystemTool,
  modeOf,
  runSystemTool,
  systemToolsPrompt
} from "./AgentSystemTools";
import { aiEnabled } from "../AIControlServices/AiControlService";
import {
  buildConversation,
  formatCampaigns,
  nowInTimezone
} from "./HandleAgentReply";

/**
 * Turno PROATIVO do agente de IA (follow-up autônomo, 18/12/2026, validado
 * com o Ryan): a IA inicia o contato — o cliente não escreveu agora.
 *
 *  - Dentro da janela de 24h: a IA escreve uma mensagem livre e curta.
 *  - Fora da janela (oficial): só o template escolhido na regra; a IA apenas
 *    decide se envia (ferramenta enviar_template_followup).
 *  - Conexão não oficial (QR) fora da janela: não inicia conversa.
 *  - A IA pode responder NADA_A_FAZER quando o contato não faz sentido.
 *  - Depois do envio: se o cliente tem dono na carteira, a conversa vai para
 *    ele e ele recebe aviso no WhatsApp; se responder, cai com o vendedor.
 */

export const NOTHING_MARK = "NADA_A_FAZER";
const TEMPLATE_TOOL = "enviar_template_followup";
const TRANSFER_TOOL = "transferir_atendimento";

export type FollowUpTrigger =
  "new_lead" | "stale_deal" | "no_reply" | "agent_task";

export const TRIGGER_LABEL: Record<string, string> = {
  new_lead: "lead novo sem resposta",
  stale_deal: "negócio parado",
  no_reply: "cliente parou de responder",
  agent_task: "tarefa da IA"
};

export interface ProactiveInput {
  companyId: number;
  agentId: number;
  contactId: number;
  ticketId?: number | null;
  dealId?: number | null;
  whatsappId?: number | null;
  trigger: FollowUpTrigger;
  reason: string;
  goal?: string | null;
  template?: { name: string; language: string; params: string[] } | null;
  attempt?: number;
  maxAttempts?: number;
  notifyOwner?: boolean;
}

export interface ProactiveResult {
  status: "done" | "nothing" | "skipped" | "failed";
  kind: "text" | "template" | "none";
  summary: string;
  ticketId: number | null;
  notifiedUserId?: number | null;
}

const running = new Set<number>();

const short = (s: string, max = 300) => {
  const t = String(s || "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};

async function resolveConn(
  input: ProactiveInput,
  contact: Contact
): Promise<Whatsapp | null> {
  if (input.whatsappId) {
    const w = await Whatsapp.findOne({
      where: { id: input.whatsappId, companyId: input.companyId }
    });
    if (w) return w;
  }
  if (input.ticketId) {
    const t = await Ticket.findOne({
      where: { id: input.ticketId, companyId: input.companyId },
      attributes: ["whatsappId"]
    });
    if (t?.whatsappId) {
      const w = await Whatsapp.findByPk(t.whatsappId);
      if (w) return w;
    }
  }
  const last = await Ticket.findOne({
    where: { contactId: contact.id, companyId: input.companyId },
    order: [["updatedAt", "DESC"]],
    attributes: ["whatsappId"]
  });
  if (last?.whatsappId) {
    const w = await Whatsapp.findByPk(last.whatsappId);
    if (w) return w;
  }
  // eslint-disable-next-line global-require
  const { resolveConnection } = require("../FlowServices/FlowEngine");
  return resolveConnection(input.companyId, null);
}

/** Variáveis dos parâmetros do template: {primeiro_nome}, {nome}, {veiculo}, {vendedor}. */
export async function renderFollowUpParams(
  params: string[],
  contact: Contact,
  deal: CrmDeal | null,
  sellerName?: string | null
): Promise<string[]> {
  const owner = sellerName ? null : await getOwner(contact);
  const name = String(contact?.name || "").trim();
  const vars: Record<string, string> = {
    nome: name,
    primeiro_nome: name.split(/\s+/)[0] || name,
    veiculo: String(deal?.title || "").trim(),
    negocio: String(deal?.title || "").trim(),
    vendedor: String(sellerName || owner?.name || "").trim()
  };
  return (params || []).map(
    p =>
      String(p ?? "")
        .replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m))
        .trim() || "-"
  );
}

export async function runProactiveTurn(
  input: ProactiveInput
): Promise<ProactiveResult> {
  const { companyId } = input;
  const res = (
    status: ProactiveResult["status"],
    summary: string,
    extra: Partial<ProactiveResult> = {}
  ): ProactiveResult => ({
    status,
    kind: "none",
    summary: short(summary, 900),
    ticketId: input.ticketId || null,
    ...extra
  });

  if (running.has(input.contactId))
    return res(
      "skipped",
      "Já existe um follow-up em andamento para este cliente."
    );
  running.add(input.contactId);

  const turnStart = Date.now();
  let inputTokens = 0;
  let outputTokens = 0;
  let steps = 0;
  const toolCalls: TraceToolCall[] = [];
  const guardrailEvents: any[] = [];
  let lastStopReason = "";
  let finalText = "";
  let traceStatus = "ok";
  let traceError = "";
  let traceTicketId: number | null = input.ticketId || null;
  let agent: AIAgent | null = null;

  try {
    agent = await AIAgent.findOne({
      where: { id: input.agentId, companyId }
    });
    if (!agent || !agent.isActive)
      return res("skipped", "Agente de IA inativo ou não encontrado.");
    if (!agent.apiKey) return res("skipped", "Agente de IA sem chave de API.");

    const contact = await Contact.findOne({
      where: { id: input.contactId, companyId }
    });
    if (!contact || contact.isGroup)
      return res("skipped", "Cliente não encontrado.");
    if (contact.followUpPaused)
      return res("skipped", "Follow-up pausado para este cliente.");

    const conn = await resolveConn(input, contact);
    if (!conn) return res("skipped", "Nenhuma conexão de WhatsApp disponível.");

    // Conversa de referência (histórico): a informada ou a mais recente.
    let refTicket: Ticket | null = null;
    if (input.ticketId) {
      refTicket = await Ticket.findOne({
        where: { id: input.ticketId, companyId, contactId: contact.id }
      });
    }
    if (!refTicket) {
      refTicket = await Ticket.findOne({
        where: { companyId, contactId: contact.id, whatsappId: conn.id },
        order: [["updatedAt", "DESC"]]
      });
    }
    traceTicketId = refTicket?.id || null;

    // eslint-disable-next-line global-require
    const {
      insideMetaWindow,
      cachedTemplates,
      deliverTemplate
    } = require("../FlowServices/FlowEngine");
    const inside: boolean = await insideMetaWindow(contact, conn);
    const official = conn.channel === "whatsapp_oficial";
    if (!inside && !official)
      return res(
        "skipped",
        "Fora da janela de 24h numa conexão não oficial (QR): a IA não inicia conversa."
      );
    if (!inside && !input.template?.name)
      return res(
        "skipped",
        "Fora da janela de 24h e a regra não tem template da Meta."
      );

    const deal = input.dealId
      ? await CrmDeal.findOne({
          where: { id: input.dealId, companyId },
          include: [
            { model: CrmStage, attributes: ["name"] },
            { model: CrmPipeline, attributes: ["name"] }
          ]
        })
      : null;
    const owner = await getOwner(contact);

    // Template (fora da janela): texto final que o cliente vai receber.
    let tplParams: string[] = [];
    let tplText = "";
    if (!inside && input.template) {
      tplParams = await renderFollowUpParams(
        input.template.params || [],
        contact,
        deal,
        owner?.name
      );
      try {
        const list: any[] = await cachedTemplates(conn);
        const tpl =
          list.find(
            t =>
              t.name === input.template!.name &&
              t.language === input.template!.language
          ) || list.find(t => t.name === input.template!.name);
        tplText = tpl ? renderTemplateText(tpl, tplParams) : "";
      } catch (e) {
        tplText = "";
      }
    }

    traceStatus = "ok";
    const memory = await loadMemory(companyId, refTicket?.id || 0, contact.id);
    const resetDays = Number(agent.conversationResetDays) || 0;
    const convo = refTicket
      ? await buildConversation(refTicket.id, companyId, resetDays, false)
      : { messages: [] as AnthropicMessage[] };

    let hasKnowledge = false;
    try {
      hasKnowledge = (await countChunks(companyId, agent.id)) > 0;
    } catch (e) {
      // best-effort
    }

    const dealLine = deal
      ? `Negócio #${deal.id}: "${deal.title}" — funil ${deal.pipeline?.name || "-"}, etapa ${deal.stage?.name || "-"}${Number(deal.value) ? `, valor R$ ${Number(deal.value).toLocaleString("pt-BR")}` : ""}.`
      : "";
    const attemptLine =
      input.attempt && input.maxAttempts
        ? `Esta é a tentativa ${input.attempt} de no máximo ${input.maxAttempts} sem resposta do cliente.`
        : "";
    const sendRule = inside
      ? `Se fizer sentido contatar, escreva UMA mensagem curta (1 a 3 frases), natural e personalizada, que puxe o cliente de volta com uma pergunta simples. Não repita mensagens anteriores, não pressione e não invente condições.`
      : `O cliente está FORA da janela de 24h do WhatsApp: você NÃO pode escrever texto livre. Para contatar, chame a ferramenta ${TEMPLATE_TOOL} (envia o template aprovado: "${short(tplText || input.template?.name || "", 400)}") e depois responda só "OK".`;

    const systemPrompt = [
      agent.systemPrompt || "",
      "",
      `Contexto: você vai INICIAR um contato de acompanhamento (follow-up) com ${contact.name || "o cliente"} pelo WhatsApp. O cliente NÃO escreveu agora.`,
      `Data e hora atuais: ${nowInTimezone()} (horário de Brasília).`,
      `Motivo do follow-up: ${input.reason}`,
      input.goal ? `Objetivo definido pela empresa: ${input.goal}` : "",
      dealLine,
      owner ? `Vendedor responsável (dono da carteira): ${owner.name}.` : "",
      attemptLine,
      formatMemoryForPrompt(memory),
      formatCampaigns(agent.campaigns),
      "REGRAS DO FOLLOW-UP:",
      `• Primeiro decida se vale a pena contatar. Se NÃO fizer sentido (cliente disse que não tem interesse, já comprou, pediu para não ser contatado, o assunto já foi resolvido ou o contato seria inconveniente), responda exatamente "${NOTHING_MARK}: <motivo curto>" e nada mais.`,
      `• ${sendRule}`,
      "• Você pode usar as ferramentas para consultar informações ou registrar algo no CRM antes de decidir.",
      "• Nunca transfira o atendimento neste modo. Responda em português do Brasil.",
      (await aiEnabled(companyId, "systemActions")) ? systemToolsPrompt(agent) : ""
    ]
      .filter(Boolean)
      .join("\n");

    // Histórico + aviso do sistema como última fala (a API exige terminar no usuário).
    const note = `[AVISO DO SISTEMA — não é mensagem do cliente] Hora de um follow-up (${TRIGGER_LABEL[input.trigger] || input.trigger}): ${input.reason}. Decida agora.`;
    const messages: AnthropicMessage[] = convo.messages.slice();
    const lastMsg = messages[messages.length - 1];
    if (
      lastMsg &&
      lastMsg.role === "user" &&
      typeof lastMsg.content === "string"
    ) {
      messages[messages.length - 1] = {
        role: "user",
        content: `${lastMsg.content}\n\n${note}`
      };
    } else {
      messages.push({ role: "user", content: note });
    }

    // Ferramentas: as do agente (sem transferir; memória só com conversa) e as
    // do sistema (sem template livre — o template é o da regra).
    const tools: any[] = buildAnthropicTools(agent.tools || [], {
      hasKnowledge
    }).filter(
      t =>
        t.name !== TRANSFER_TOOL && (refTicket || t.name !== MEMORY_TOOL_NAME)
    );
    try {
      tools.push(
        ...(
          await buildSystemTools(agent, {
            companyId,
            ticketId: refTicket?.id || null
          })
        ).filter(t => t.name !== "template_enviar")
      );
    } catch (err: any) {
      logger.warn(
        `[Follow-up] ferramentas do sistema indisponíveis: ${err?.message}`
      );
    }
    if (!inside) {
      tools.push({
        name: TEMPLATE_TOOL,
        description:
          "Envia ao cliente o template de follow-up aprovado pela Meta (o texto já está definido). Use só se decidir contatar.",
        input_schema: { type: "object", properties: {}, required: [] }
      });
    }

    const guardrails = normalizeGuardrails(agent.guardrails);
    const ctx: AgentToolContext = {
      companyId,
      ticketId: refTicket?.id || 0,
      agentId: agent.id,
      contactId: contact.id,
      contactName: contact.name || "",
      contactNumber: contact.number || "",
      transferQueueId: null
    };

    let templateRequested = false;
    let externalCalls = 0;
    const maxSteps = agent.maxToolSteps || 5;
    for (let step = 0; step <= maxSteps; step += 1) {
      steps += 1;
      // eslint-disable-next-line no-await-in-loop
      const resp = await callMessages({
        apiKey: agent.apiKey,
        model: agent.model,
        maxTokens: agent.maxTokens,
        temperature: Number(agent.temperature),
        system: systemPrompt,
        messages,
        tools,
        workspaceId: agent.anthropicWorkspaceId || undefined
      });
      inputTokens += Number(resp.raw?.usage?.input_tokens || 0);
      outputTokens += Number(resp.raw?.usage?.output_tokens || 0);
      lastStopReason = resp.stopReason || lastStopReason;
      const toolUses = extractToolUses(resp.content);
      if (!(resp.stopReason === "tool_use" && toolUses.length)) {
        finalText = extractText(resp.content);
        break;
      }
      messages.push({ role: "assistant", content: resp.content });
      const results: any[] = [];
      // eslint-disable-next-line no-restricted-syntax
      for (const tu of toolUses) {
        if (tu.name === TEMPLATE_TOOL && !inside) {
          templateRequested = true;
          toolCalls.push({ name: tu.name, status: "ok" } as any);
          results.push({
            type: "tool_result",
            tool_use_id: tu.id,
            content: "Template será enviado. Responda apenas OK."
          });
          // eslint-disable-next-line no-continue
          continue;
        }
        if (tu.name === TRANSFER_TOOL) {
          results.push({
            type: "tool_result",
            tool_use_id: tu.id,
            content: "Transferência não disponível no follow-up.",
            is_error: true
          });
          // eslint-disable-next-line no-continue
          continue;
        }
        const def = findToolDef(agent.tools, tu.name);
        const isExternal = !!def || tu.name === ESTOQUE_TOOL_NAME;
        const decision = checkToolCall({
          cfg: guardrails,
          toolName: tu.name,
          input: tu.input,
          toolDef: def,
          callsSoFar: isExternal ? externalCalls : 0
        });
        if (!decision.allowed) {
          if (decision.event) guardrailEvents.push(decision.event);
          toolCalls.push({
            name: tu.name,
            status: "blocked",
            blocked: true,
            isError: true,
            reason: decision.reason
          });
          results.push({
            type: "tool_result",
            tool_use_id: tu.id,
            content: `Ação bloqueada por política de segurança: ${decision.reason}`,
            is_error: true
          });
          // eslint-disable-next-line no-continue
          continue;
        }
        if (isExternal) externalCalls += 1;
        const startedAt = Date.now();
        // eslint-disable-next-line no-await-in-loop
        const r =
          isSystemTool(tu.name) && modeOf(agent, tu.name) !== "off"
            ? await runSystemTool(agent, tu.name, tu.input, {
                companyId,
                ticketId: refTicket?.id || null,
                contactId: contact.id,
                agentId: agent.id
              })
            : await executeTool(tu.name, tu.input, agent.tools, ctx);
        toolCalls.push({
          name: tu.name,
          status: r.isError ? "error" : "ok",
          ms: Date.now() - startedAt,
          isError: !!r.isError
        });
        results.push({
          type: "tool_result",
          tool_use_id: tu.id,
          content: r.content,
          ...(r.isError ? { is_error: true } : {})
        });
      }
      messages.push({ role: "user", content: results });
    }

    const text = String(finalText || "").trim();
    const nothing = text.toUpperCase().includes(NOTHING_MARK);
    const reasonNothing =
      text
        .slice(text.toUpperCase().indexOf(NOTHING_MARK) + NOTHING_MARK.length)
        .replace(/^[\s:.-]+/, "")
        .trim() || "a IA decidiu não contatar agora";

    // --------------------------------------------------- envio
    let sentTicketId: number | null = null;
    let kind: ProactiveResult["kind"] = "none";
    let sentText = "";
    if (!inside) {
      if (!templateRequested || nothing) {
        traceStatus = "ok";
        return res(
          "nothing",
          nothing ? reasonNothing : text || "a IA decidiu não enviar o template"
        );
      }
      const out = await deliverTemplate(
        companyId,
        contact,
        conn,
        input.template!.name,
        input.template!.language || "pt_BR",
        tplParams,
        `followup-${contact.id}`
      );
      sentTicketId = out.ticketId;
      kind = "template";
      sentText = tplText || `[Template: ${input.template!.name}]`;
    } else {
      if (nothing || !text) {
        return res(
          "nothing",
          nothing ? reasonNothing : "a IA não escreveu mensagem"
        );
      }
      const { ticket } = await FindOrCreateTicketService(
        contact,
        conn.id,
        companyId,
        { incrementUnread: false }
      );
      const full = await Ticket.findByPk(ticket.id, {
        include: ["contact", "whatsapp"]
      });
      await SendWhatsAppMessage({ body: text, ticket: full || ticket });
      sentTicketId = ticket.id;
      kind = "text";
      sentText = text;
    }
    traceTicketId = sentTicketId || traceTicketId;
    finalText = sentText;

    // --------------------------------------------- dono / aviso
    let notifiedUserId: number | null = null;
    try {
      const ticket = sentTicketId ? await Ticket.findByPk(sentTicketId) : null;
      let notifyUser: User | null = owner;
      if (!notifyUser && ticket?.userId)
        notifyUser = await User.findByPk(ticket.userId);
      if (ticket && !ticket.userId && owner) {
        await assignTicketTo(ticket.id, owner.id);
      }
      if (input.notifyOwner !== false && notifyUser?.whatsappNumber) {
        const notice = await sendTeamNotice(
          companyId,
          "internal",
          notifyUser.whatsappNumber,
          [
            `IA fez follow-up (${TRIGGER_LABEL[input.trigger] || input.trigger}): "${short(sentText, 220)}". Se o cliente responder, a conversa é sua.`,
            contact.name || "-",
            prettyPhone(contact.number)
          ]
        );
        if (notice.ok) notifiedUserId = notifyUser.id;
        else
          logger.warn(
            `[Follow-up] aviso ao vendedor não enviado: ${notice.error}`
          );
      }
    } catch (err: any) {
      logger.warn(`[Follow-up] pós-envio: ${err?.message}`);
    }

    logger.info(
      `[Follow-up] ${kind} enviado ao contato ${contact.id} (agente=${agent.id}, gatilho=${input.trigger}, ticket=${sentTicketId}).`
    );
    return res("done", sentText, {
      kind,
      ticketId: sentTicketId,
      notifiedUserId
    });
  } catch (err: any) {
    traceStatus = "error";
    traceError = describeAnthropicError(err);
    return res("failed", traceError || err?.message || "erro");
  } finally {
    running.delete(input.contactId);
    if (agent && (steps > 0 || traceStatus === "error")) {
      await recordTrace({
        companyId,
        ticketId: traceTicketId as any,
        agentId: agent.id,
        model: agent.model,
        inputTokens,
        outputTokens,
        latencyMs: Date.now() - turnStart,
        steps,
        toolCalls: [
          { name: `follow-up:${input.trigger}`, status: "ok" } as any,
          ...toolCalls
        ],
        guardrailEvents,
        stopReason: lastStopReason,
        status: traceStatus,
        finalText,
        error: traceError
      });
    }
  }
}
