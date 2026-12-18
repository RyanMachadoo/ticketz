import axios from "axios";
import { Op } from "sequelize";
import Flow, { FlowGraph, FlowNode } from "../../models/Flow";
import FlowVersion from "../../models/FlowVersion";
import FlowRun from "../../models/FlowRun";
import FlowTask from "../../models/FlowTask";
import FlowRunLog from "../../models/FlowRunLog";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Message from "../../models/Message";
import Whatsapp from "../../models/Whatsapp";
import Tag from "../../models/Tag";
import ContactTag from "../../models/ContactTag";
import CrmDeal from "../../models/CrmDeal";
import CrmStage from "../../models/CrmStage";
import CrmPipeline from "../../models/CrmPipeline";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import * as EvoHubProvider from "../EvoHubServices/EvoHubProvider";
import { renderTemplateText } from "../CampaignService/renderTemplate";
import FindOrCreateTicketService from "../TicketServices/FindOrCreateTicketService";
import UpdateTicketService from "../TicketServices/UpdateTicketService";
import CreateMessageService from "../MessageServices/CreateMessageService";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";
import { handoffToSeller } from "../AIAgentServices/AgentSellerService";
import { firstName, prettyPhone, sendTeamNotice } from "../TeamNotifyServices/TeamNotifyService";
import { getOwner } from "../WalletServices/WalletService";
import { dispatchWebhookEvent } from "../WebhookServices/DispatchWebhook";
import { logger } from "../../utils/logger";
import { aiEnabled } from "../AIControlServices/AiControlService";
import ExternalRecord from "../../models/ExternalRecord";
import * as FlowAi from "./flowAi";
import IntegrationSource from "../../models/IntegrationSource";
import { NODE_TYPES, outputsOf, UNIT_MS } from "./flowCatalog";
import {
  FlowVars,
  render,
  evalCondition,
  nextAllowedTime,
  norm
} from "./flowRuntime";

/**
 * Motor dos fluxos (CRM fase 2).
 *
 * Confiabilidade (mesmo padrão das automações de pós-vendas):
 *  - cada próximo bloco vira uma FlowTask no banco (sobrevive a reinício);
 *  - trava atômica pending -> processing (nunca executa 2x);
 *  - tarefa presa em processing > 10 min volta para pending;
 *  - falha transitória (rede, 5xx, 429) tenta de novo (3x, com espera).
 *
 * Regras validadas com o Ryan (27/11/2026):
 *  - mensagens ao cliente só na janela de envio do fluxo (padrão seg–sex
 *    8h–18h, sáb 8h–12h); fora dela, aguardam o próximo horário;
 *  - reentrada: o mesmo evento (mesma referência, ex.: O.S) nunca roda 2x;
 *    sem referência (mensagem/etapa), 1 execução aberta por cliente;
 *  - modo teste: esperas encurtadas, sem janela, avisos internos vão para o
 *    número de teste.
 */

const MAX_ATTEMPTS = 3;
const MAX_DEPTH = 3; // fluxo disparando fluxo (via negócio): evita laço
const TEST_WAIT_CAP_MS = 60 * 1000;
const TEST_REPLY_CAP_MS = 2 * 60 * 1000;
const FINAL = ["completed", "failed", "cancelled"];

const onlyDigits = (s: any): string => String(s || "").replace(/\D/g, "");

// ---------------------------------------------------------------- helpers

export async function getRunGraph(run: FlowRun): Promise<FlowGraph> {
  if (run.versionId) {
    const version = await FlowVersion.findByPk(run.versionId);
    if (version?.graph) return version.graph;
  }
  return (run.context?.__graph as FlowGraph) || { nodes: [], edges: [] };
}

const nodeById = (graph: FlowGraph, id: string): FlowNode | undefined =>
  (graph.nodes || []).find(n => n.id === id);

/** Destinos das ligações que saem de `handle` do bloco. */
function targetsOf(graph: FlowGraph, node: FlowNode, handle: string): string[] {
  const defaultHandle = outputsOf(node)[0];
  return (graph.edges || [])
    .filter(e => e.source === node.id && (e.sourceHandle || defaultHandle) === handle)
    .map(e => e.target);
}

async function log(
  run: FlowRun,
  node: FlowNode | { id: string; type: string },
  status: "ok" | "error" | "waiting" | "skipped",
  message: string,
  data: any = null
): Promise<void> {
  try {
    await FlowRunLog.create({
      companyId: run.companyId,
      runId: run.id,
      nodeId: node.id,
      nodeType: node.type,
      status,
      message: String(message || "").slice(0, 2000),
      data
    } as any);
  } catch (e) {
    // log é best-effort
  }
}

async function scheduleTargets(
  run: FlowRun,
  graph: FlowGraph,
  node: FlowNode,
  handles: string[],
  runAt: Date
): Promise<number> {
  let count = 0;
  for (const handle of handles) {
    for (const target of targetsOf(graph, node, handle)) {
      // eslint-disable-next-line no-await-in-loop
      await FlowTask.create({
        companyId: run.companyId,
        runId: run.id,
        nodeId: target,
        kind: "execute",
        runAt,
        status: "pending"
      } as any);
      count += 1;
    }
  }
  return count;
}

/** Fecha a execução quando não há mais nada pendente nem resposta esperada. */
async function settleRun(runId: number): Promise<void> {
  const run = await FlowRun.findByPk(runId);
  if (!run || FINAL.includes(run.status)) return;
  const open = await FlowTask.count({
    where: { runId, status: { [Op.in]: ["pending", "processing"] } }
  });
  if (open === 0 && !run.waitingNodeId) {
    // Trava por referência é permanente (mesmo evento nunca roda 2x); trava
    // por cliente é liberada ao terminar.
    const lockKey = run.lockKey && run.lockKey.includes(":c:") ? null : run.lockKey;
    // Algum ramo terminou em erro sem caminho de falha => "failed".
    await run.update({
      status: run.lastError ? "failed" : "completed",
      finishedAt: new Date(),
      lockKey
    });
    return;
  }
  const status = run.waitingNodeId ? "waiting" : "running";
  if (run.status !== status) await run.update({ status });
}

/** Conexão de envio do fluxo: a escolhida, senão a oficial, senão a padrão. */
export async function resolveConnection(
  companyId: number,
  whatsappId?: number | null
): Promise<Whatsapp | null> {
  if (whatsappId) {
    const w = await Whatsapp.findOne({ where: { id: whatsappId, companyId } });
    if (w) return w;
  }
  const official = await Whatsapp.findOne({
    where: { companyId, channel: "whatsapp_oficial" }
  });
  if (official) return official;
  try {
    return await GetDefaultWhatsApp(companyId);
  } catch (e) {
    return null;
  }
}

async function buildVars(run: FlowRun, contact: Contact): Promise<FlowVars> {
  const ctx = run.context || {};
  let deal: FlowVars["deal"] = null;
  if (run.dealId) {
    const d = await CrmDeal.findByPk(run.dealId, {
      include: [
        { model: CrmStage, attributes: ["name"] },
        { model: CrmPipeline, attributes: ["name"] }
      ]
    });
    if (d) {
      deal = {
        title: d.title,
        value: Number(d.value || 0),
        stage: d.stage?.name,
        pipeline: d.pipeline?.name
      };
    }
  }
  const owner = await getOwner(contact);
  return {
    contact: { name: contact?.name, number: contact?.number, email: contact?.email },
    seller: owner ? { name: owner.name } : null,
    event: ctx.event || {},
    reference: run.reference,
    reply: ctx.reply || {},
    deal,
    http: ctx.http || {},
    records: ctx.records || {},
    ai: ctx.ai || {}
  };
}

/** Erro que vale tentar de novo (rede, 5xx, 429). */
const isTransient = (err: any): boolean => {
  const status = err?.response?.status;
  if (!status) return true;
  return status >= 500 || status === 429;
};

// Cache da lista de templates por conexão (para o texto que vai no histórico).
const templateCache = new Map<number, { at: number; list: any[] }>();
/** Templates da conexão (cache de 10 min). Exportado: agente de IA (18/12/2026). */
export async function cachedTemplates(conn: Whatsapp): Promise<any[]> {
  const hit = templateCache.get(conn.id);
  let list = hit && Date.now() - hit.at < 10 * 60 * 1000 ? hit.list : null;
  if (!list) {
    try {
      list = await EvoHubProvider.getTemplates(conn);
      templateCache.set(conn.id, { at: Date.now(), list });
    } catch (e) {
      list = [];
    }
  }
  return list || [];
}
async function findTemplate(conn: Whatsapp, name: string, language: string): Promise<any> {
  const list = await cachedTemplates(conn);
  return (
    list.find(t => t.name === name && t.language === language) ||
    list.find(t => t.name === name) ||
    null
  );
}

/**
 * Espelha a mensagem enviada na conversa do cliente ("só histórico", igual às
 * campanhas): se o ticket foi criado agora por nós, fecha de volta.
 * Exportado: também usado pelo conteúdo recorrente (fase 5).
 */
export async function mirrorMessage(
  companyId: number,
  contact: Contact,
  conn: Whatsapp,
  body: string,
  wamid: string | null,
  idPrefix: string
): Promise<number | null> {
  try {
    const { ticket, justCreated } = await FindOrCreateTicketService(
      contact,
      conn.id,
      companyId,
      { incrementUnread: false }
    );
    await CreateMessageService({
      messageData: {
        id: wamid || `${idPrefix}-${Date.now()}`,
        ticketId: ticket.id,
        contactId: contact.id,
        body,
        fromMe: true,
        read: true,
        mediaType: "chat",
        ack: 1,
        channel: conn.channel
      } as any,
      companyId
    });
    if (justCreated) await ticket.update({ status: "closed", unreadMessages: 0 });
    return ticket.id;
  } catch (err: any) {
    logger.warn(`[Fluxos] não consegui espelhar a mensagem na conversa (${idPrefix}): ${err?.message}`);
    return null;
  }
}

async function persistCopy(
  run: FlowRun,
  contact: Contact,
  conn: Whatsapp,
  body: string,
  wamid: string | null
): Promise<void> {
  const ticketId = await mirrorMessage(run.companyId, contact, conn, body, wamid, `flow-${run.id}`);
  if (ticketId && !run.ticketId) await run.update({ ticketId });
}

/** Envia um template aprovado e espelha na conversa. Exportado (fase 5). */
export async function deliverTemplate(
  companyId: number,
  contact: Contact,
  conn: Whatsapp,
  templateName: string,
  language: string,
  params: string[],
  idPrefix: string
): Promise<{ wamid: string | null; ticketId: number | null }> {
  if (conn.channel !== "whatsapp_oficial") {
    throw Object.assign(new Error("Template só pode ser enviado por conexão oficial (EvoHub)."), {
      response: { status: 400 }
    });
  }
  const components: any[] = [];
  if (params.length) {
    components.push({ type: "body", parameters: params.map((text: string) => ({ type: "text", text })) });
  }
  const res = await EvoHubProvider.sendTemplate(
    conn,
    onlyDigits(contact.number),
    templateName,
    language,
    components.length ? components : undefined
  );
  const wamid = res?.wamid || null;
  const tpl = await findTemplate(conn, templateName, language);
  const body = tpl ? renderTemplateText(tpl, params) : `[Template: ${templateName}]`;
  const ticketId = await mirrorMessage(companyId, contact, conn, body, wamid, idPrefix);
  return { wamid, ticketId };
}

async function sendTemplate(
  run: FlowRun,
  contact: Contact,
  conn: Whatsapp,
  d: any,
  vars: FlowVars
): Promise<string | null> {
  const params = (Array.isArray(d.params) ? d.params : []).map((p: any) => render(p, vars));
  const { wamid, ticketId } = await deliverTemplate(
    run.companyId,
    contact,
    conn,
    d.templateName,
    d.language || "pt_BR",
    params,
    `flow-${run.id}`
  );
  if (ticketId && !run.ticketId) await run.update({ ticketId });
  return wamid;
}

/** Cliente falou com a empresa nas últimas 24h (janela da Meta)? Exportado: follow-up da IA. */
export async function insideMetaWindow(contact: Contact, conn: Whatsapp): Promise<boolean> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const last = await Message.findOne({
    where: { contactId: contact.id, fromMe: false, createdAt: { [Op.gte]: since } },
    include: [{ model: Ticket, attributes: ["id"], where: { whatsappId: conn.id }, required: true }],
    attributes: ["id"]
  });
  return !!last;
}

async function sendText(run: FlowRun, contact: Contact, conn: Whatsapp, text: string): Promise<string | null> {
  if (conn.channel === "whatsapp_oficial" && !(await insideMetaWindow(contact, conn))) {
    throw Object.assign(
      new Error("Fora da janela de 24h da Meta: o cliente não falou nas últimas 24h. Use um template."),
      { response: { status: 400 } }
    );
  }
  const { ticket, justCreated } = await FindOrCreateTicketService(contact, conn.id, run.companyId, {
    incrementUnread: false
  });
  const full = await Ticket.findByPk(ticket.id, { include: ["contact", "whatsapp"] });
  const sent: any = await SendWhatsAppMessage({ body: text, ticket: full || ticket });
  if (justCreated) await ticket.update({ status: "closed", unreadMessages: 0 });
  if (!run.ticketId) await run.update({ ticketId: ticket.id });
  // id da mensagem (wamid no oficial): usado nas métricas de entrega/leitura
  return sent?.key?.id || null;
}

async function resolveDealId(run: FlowRun, contact: Contact, pipelineId?: number): Promise<number | null> {
  if (run.dealId) return run.dealId;
  const where: any = { companyId: run.companyId, contactId: contact.id, status: "open" };
  if (pipelineId) where.pipelineId = pipelineId;
  const deal = await CrmDeal.findOne({ where, order: [["updatedAt", "DESC"]] });
  return deal?.id || null;
}

// ---------------------------------------------------------------- blocos

interface NodeResult {
  handles: string[];
  childrenAt?: Date;
  waitUntil?: Date; // aguardar resposta até
  status?: "ok" | "skipped";
  message: string;
  data?: any;
}

const durationMs = (amount: any, unit: string): number =>
  Math.max(0, Number(amount) || 0) * (UNIT_MS[unit] || UNIT_MS.minutes);

const fmt = (d: Date): string =>
  new Date(d.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ");

async function runNode(
  run: FlowRun,
  flow: Flow | null,
  node: FlowNode,
  contact: Contact
): Promise<NodeResult> {
  const d = node.data || {};
  const vars = await buildVars(run, contact);
  const now = new Date();
  // Lazy: só resolve conexão quando o bloco precisa.
  const conn = async (): Promise<Whatsapp> => {
    const c = await resolveConnection(run.companyId, flow?.whatsappId);
    if (!c) {
      throw Object.assign(new Error("Nenhuma conexão de WhatsApp disponível para enviar."), {
        response: { status: 400 }
      });
    }
    return c;
  };

  // Central da IA (18/12/2026): IA nos fluxos desligada = blocos de IA seguem
  // pelo caminho neutro (outra / próximo / "transferiu", para um humano).
  if (String(node.type).startsWith("ai_") && !(await aiEnabled(run.companyId, "flows"))) {
    const handle =
      node.type === "ai_classify" ? "other" : node.type === "ai_agent" ? "transferred" : "next";
    return {
      handles: [handle],
      status: "skipped",
      message: "IA nos fluxos desligada na Central da IA; seguiu sem a IA"
    };
  }

  switch (node.type) {
    case "wait": {
      let ms = durationMs(d.amount, d.unit);
      if (run.isTest) ms = Math.min(ms, TEST_WAIT_CAP_MS);
      const base = d.base === "event" && !run.isTest ? new Date(run.eventAt || run.createdAt) : now;
      let at = new Date(base.getTime() + ms);
      if (at < now) at = now;
      return { handles: ["next"], childrenAt: at, message: `Aguardando até ${fmt(at)}` };
    }

    case "wait_reply": {
      let ms = durationMs(d.timeoutAmount, d.timeoutUnit);
      if (run.isTest) ms = Math.min(ms, TEST_REPLY_CAP_MS);
      const until = new Date(now.getTime() + ms);
      return { handles: [], waitUntil: until, message: `Aguardando resposta até ${fmt(until)}`, data: { kind: "asked" } };
    }

    case "condition": {
      const ok = evalCondition(d.rules || [], d.match === "any" ? "any" : "all", vars);
      return { handles: [ok ? "yes" : "no"], message: ok ? "Condição verdadeira" : "Condição falsa" };
    }

    case "split": {
      const bucket = (run.id * 37 + 11) % 100;
      const a = bucket < Number(d.percentA || 50);
      return { handles: [a ? "a" : "b"], message: `Caminho ${a ? "A" : "B"}` };
    }

    case "send_template": {
      const c = await conn();
      const wamid = await sendTemplate(run, contact, c, d, vars);
      return { handles: ["next"], message: `Template "${d.templateName}" enviado`, data: { wamid } };
    }

    case "send_text": {
      const c = await conn();
      const wamid = await sendText(run, contact, c, render(d.text, vars));
      return { handles: ["next"], message: "Mensagem enviada", data: { wamid } };
    }

    case "ask": {
      const c = await conn();
      const buttons: string[] = (d.buttons || []).map((b: any) => String(b));
      let wamid: string | null = null;
      if (d.mode === "text") {
        const options = buttons.map((b, i) => `${i + 1} - ${b}`).join("\n");
        wamid = await sendText(run, contact, c, `${render(d.text, vars)}\n\n${options}`);
      } else {
        wamid = await sendTemplate(run, contact, c, d, vars);
      }
      // Guarda a mensagem da pergunta: a resposta por botão cita esse wamid e
      // assim casa com a pesquisa certa (cliente com 2 O.S pendentes).
      await run.update({ context: { ...(run.context || {}), waitWamid: wamid } });
      let ms = durationMs(d.timeoutAmount, d.timeoutUnit);
      if (run.isTest) ms = Math.min(ms, TEST_REPLY_CAP_MS);
      const until = new Date(now.getTime() + ms);
      return {
        handles: [],
        waitUntil: until,
        message: `Pergunta enviada; aguardando resposta até ${fmt(until)}`,
        data: { wamid, kind: "asked" }
      };
    }

    case "notify": {
      // Avisos à equipe saem SEMPRE pelo número oficial com template
      // (16/12/2026: a conexão QR Code estava sendo banida).
      const official = await resolveConnection(run.companyId, flow?.whatsappId);
      let number = onlyDigits(d.number);
      let who = "responsável";
      if (d.target === "quality") {
        number = onlyDigits(official?.qualityNumber) ||
          onlyDigits(await GetCompanySetting(run.companyId, "automationQualityNumber", ""));
        who = "qualidade";
      } else if (d.target === "owner") {
        const owner = await getOwner(contact);
        if (!owner) return { handles: ["next"], message: "Cliente sem dono na carteira: aviso não enviado", status: "skipped" };
        number = onlyDigits(owner.whatsappNumber);
        who = owner.name;
      }
      if (run.isTest) number = onlyDigits(contact.number);
      if (!number) throw Object.assign(new Error(`WhatsApp do ${who} não cadastrado.`), { response: { status: 400 } });
      const prefix = run.isTest ? "[TESTE] " : "";
      const notice = d.target === "quality"
        ? await sendTeamNotice(run.companyId, "quality", number, [
          `${prefix}${contact.name || "-"}`,
          prettyPhone(contact.number),
          render("{resposta}", vars) || "-",
          render("{referencia}", vars) || "-"
        ], { whatsappId: official?.id })
        : await sendTeamNotice(run.companyId, "internal", number, [
          `${prefix}${render(d.text, vars)}`,
          contact.name || "-",
          prettyPhone(contact.number)
        ], { whatsappId: official?.id });
      if (!notice.ok) {
        throw Object.assign(new Error(`Aviso não enviado: ${notice.error}`), { response: { status: 400 } });
      }
      return { handles: ["next"], message: `Aviso (${notice.template}) enviado para ${who} (${number})` };
    }

    case "transfer": {
      if (d.mode === "rodizio") {
        // Dono da carteira primeiro (a conversa fica no nome dele); sem dono,
        // rodízio. Aviso pelo número oficial (template).
        const c = await resolveConnection(run.companyId, flow?.whatsappId);
        let ticketId = run.ticketId || null;
        if (contact.walletUserId && c && !run.isTest) {
          const open = ticketId ? await Ticket.findByPk(ticketId) : null;
          if (!open || open.status === "closed") {
            ticketId = (await FindOrCreateTicketService(contact, c.id, run.companyId, { incrementUnread: false })).ticket.id;
            if (!run.ticketId) await run.update({ ticketId });
          }
        }
        const result = await handoffToSeller({
          companyId: run.companyId,
          contactName: contact.name,
          contactNumber: contact.number,
          motivo: render(d.motivo || "Lead enviado por fluxo automático.", vars),
          whatsappId: c?.id,
          contactId: contact.id,
          ticketId,
          origin: `Fluxo "${flow?.name || "automático"}"`
        } as any);
        if (!result) throw Object.assign(new Error("Nenhum vendedor disponível (sem dono na carteira e rodízio vazio)."), { response: { status: 400 } });
        return {
          handles: ["next"],
          message: result.viaOwner
            ? `Cliente da carteira: enviado ao dono ${result.sellerName}${result.noticeSent ? "" : " (aviso no WhatsApp não enviado)"}`
            : `Lead enviado ao vendedor ${result.sellerName}`
        };
      }
      const c = await conn();
      let ticket = run.ticketId ? await Ticket.findByPk(run.ticketId) : null;
      if (!ticket || ticket.status === "closed") {
        ticket = (await FindOrCreateTicketService(contact, c.id, run.companyId, { incrementUnread: false })).ticket;
      }
      await UpdateTicketService({
        ticketData: { queueId: Number(d.queueId), status: "pending", userId: null },
        ticketId: ticket.id,
        companyId: run.companyId
      });
      await ticket.update({ useAgent: false });
      if (!run.ticketId) await run.update({ ticketId: ticket.id });
      return { handles: ["next"], message: `Atendimento #${ticket.id} enviado para a fila` };
    }

    case "deal_create": {
      // Import tardio: DealService importa este motor (gatilhos de negócio).
      // eslint-disable-next-line global-require
      const { createDeal } = require("../CrmServices/DealService");
      const deal = await createDeal(
        run.companyId,
        0,
        {
          pipelineId: d.pipelineId,
          stageId: d.stageId,
          contactId: contact.id,
          ticketId: run.ticketId || null,
          userId: d.userId || null,
          title: `${run.isTest ? "[Teste] " : ""}${render(d.title || "{nome}", vars)}`,
          value: render(d.value || "", vars),
          source: "fluxo",
          lostReason: render(d.lostReason || "", vars) || null
        },
        { flowDepth: (run.context?.__depth || 0) + 1 }
      );
      await run.update({ dealId: deal.id });
      return { handles: ["next"], message: `Negócio #${deal.id} criado`, data: { dealId: deal.id } };
    }

    case "deal_move": {
      // eslint-disable-next-line global-require
      const { moveDeal } = require("../CrmServices/DealService");
      const stage = await CrmStage.findOne({ where: { id: d.stageId, companyId: run.companyId } });
      if (!stage) throw Object.assign(new Error("Etapa não encontrada."), { response: { status: 400 } });
      const dealId = await resolveDealId(run, contact, stage.pipelineId);
      if (!dealId) throw Object.assign(new Error("Cliente sem negócio aberto para mover."), { response: { status: 400 } });
      await moveDeal(
        run.companyId,
        0,
        dealId,
        { stageId: stage.id, index: 0, lostReason: render(d.lostReason || "", vars) || "Movido por fluxo automático" },
        { flowDepth: (run.context?.__depth || 0) + 1 }
      );
      if (!run.dealId) await run.update({ dealId });
      return { handles: ["next"], message: `Negócio #${dealId} movido para "${stage.name}"` };
    }

    case "deal_assign": {
      // eslint-disable-next-line global-require
      const { updateDeal } = require("../CrmServices/DealService");
      const dealId = await resolveDealId(run, contact);
      if (!dealId) throw Object.assign(new Error("Cliente sem negócio aberto."), { response: { status: 400 } });
      await updateDeal(run.companyId, 0, dealId, { userId: d.userId });
      return { handles: ["next"], message: `Responsável do negócio #${dealId} alterado` };
    }

    case "tag": {
      const tag = await Tag.findOne({ where: { id: d.tagId, companyId: run.companyId } });
      if (!tag) throw Object.assign(new Error("Tag não encontrada."), { response: { status: 400 } });
      await ContactTag.findOrCreate({ where: { contactId: contact.id, tagId: tag.id } });
      return { handles: ["next"], message: `Tag "${tag.name}" aplicada` };
    }

    case "ai_classify": {
      const agent = await FlowAi.loadAgent(run.companyId, d.agentId);
      const categories = (Array.isArray(d.categories) ? d.categories : []).map((c: any) => ({
        label: String(c?.label || "").trim(),
        description: String(c?.description || "")
      }));
      const text = d.input === "custom" ? render(d.text, vars) : String(vars.reply?.text || "");
      let result: any = { categoria: "outra", confianca: null, motivo: "sem texto para classificar" };
      let handle = "other";
      if (text.trim()) {
        const r = await FlowAi.classify(run, agent, text, categories, render(d.instructions || "", vars));
        result = { categoria: r.label, confianca: r.confidence, motivo: r.reason };
        if (r.index >= 0) handle = `cat_${r.index}`;
      }
      await run.update({ context: { ...(run.context || {}), ai: { ...(run.context?.ai || {}), [node.id]: result } } });
      return {
        handles: [handle],
        message: `IA classificou como "${result.categoria}"${result.motivo ? ` (${result.motivo})` : ""}`,
        data: { categoria: result.categoria, confianca: result.confianca }
      };
    }

    case "ai_generate": {
      const agent = await FlowAi.loadAgent(run.companyId, d.agentId);
      const texto = await FlowAi.generate(run, agent, render(d.instructions, vars), Number(d.maxChars) || 600);
      await run.update({ context: { ...(run.context || {}), ai: { ...(run.context?.ai || {}), [node.id]: { texto } } } });
      if (d.send) {
        const c = await conn();
        const wamid = await sendText(run, contact, c, texto);
        return { handles: ["next"], message: `IA escreveu e enviou: "${texto.slice(0, 120)}"`, data: { wamid } };
      }
      return { handles: ["next"], message: `IA escreveu: "${texto.slice(0, 160)}"` };
    }

    case "ai_extract": {
      const agent = await FlowAi.loadAgent(run.companyId, d.agentId);
      const fields: FlowAi.ExtractField[] = (Array.isArray(d.fields) ? d.fields : []).map((f: any) => ({
        key: String(f.key),
        label: f.label,
        type: f.type,
        description: f.description
      }));
      const text =
        d.input === "custom"
          ? render(d.text, vars)
          : d.input === "reply"
            ? String(vars.reply?.text || "")
            : await FlowAi.conversationText(run, contact.id, 20);
      const values = text.trim() ? await FlowAi.extract(run, agent, text, fields, render(d.instructions || "", vars)) : {};
      await run.update({ context: { ...(run.context || {}), ai: { ...(run.context?.ai || {}), [node.id]: values } } });
      // Grava no negócio do cliente (o deste fluxo ou o aberto mais recente)
      const saved: string[] = [];
      const targets = (Array.isArray(d.fields) ? d.fields : []).filter((f: any) => f.target && values[f.key] !== undefined);
      if (targets.length) {
        const dealId = await resolveDealId(run, contact);
        if (dealId) {
          const deal = await CrmDeal.findByPk(dealId);
          if (deal) {
            const patch: any = {};
            const custom = { ...(deal.customFields || {}) };
            targets.forEach((f: any) => {
              const v = values[f.key];
              if (f.target === "deal.value") patch.value = v;
              else if (f.target === "deal.title") patch.title = String(v);
              else if (String(f.target).startsWith("deal.field:")) custom[String(f.target).slice(11)] = v;
              else return;
              saved.push(f.key);
            });
            if (Object.keys(custom).length) patch.customFields = custom;
            // eslint-disable-next-line global-require
            const { updateDeal } = require("../CrmServices/DealService");
            await updateDeal(run.companyId, 0, dealId, patch);
            if (!run.dealId) await run.update({ dealId });
          }
        }
      }
      const found = Object.keys(values);
      return {
        handles: ["next"],
        message: found.length
          ? `IA extraiu: ${found.map(k => `${k}=${values[k]}`).join(", ").slice(0, 300)}${saved.length ? ` · gravado no negócio: ${saved.join(", ")}` : ""}`
          : "IA não encontrou os dados no texto",
        data: { fields: found, saved }
      };
    }

    case "ai_agent": {
      const agent = await FlowAi.loadAgent(run.companyId, d.agentId);
      const c = await conn();
      const { ticket } = await FindOrCreateTicketService(contact, c.id, run.companyId, { incrementUnread: false });
      if (!run.ticketId) await run.update({ ticketId: ticket.id });
      if (ticket.userId) {
        // Já está com um atendente: não tira a conversa de um humano.
        return { handles: ["transferred"], message: "A conversa já está com um atendente; seguiu por \"transferiu\"" };
      }
      if (ticket.status === "closed") await ticket.update({ status: "pending" });
      await ticket.update({ useAgent: true });
      let ms = durationMs(d.timeoutAmount, d.timeoutUnit);
      if (run.isTest) ms = Math.min(ms, TEST_REPLY_CAP_MS);
      const until = new Date(now.getTime() + ms);
      await run.update({
        context: {
          ...(run.context || {}),
          agentWait: { nodeId: node.id, agentId: agent.id, goal: render(d.goal, vars), ticketId: ticket.id }
        }
      });
      return {
        handles: [],
        waitUntil: until,
        message: `Conversa entregue ao agente "${agent.name}" até ${fmt(until)}`,
        data: { kind: "agent", agentId: agent.id }
      };
    }

    case "consult": {
      const where: any = { companyId: run.companyId, contactId: contact.id, kind: String(d.kind || "") };
      const days = Number(d.withinDays);
      if (days > 0) where.occurredAt = { [Op.gte]: new Date(Date.now() - days * 24 * 3600 * 1000) };
      const include: any[] = [{ model: IntegrationSource, attributes: ["key", "name"], ...(d.sourceKey ? { where: { key: String(d.sourceKey) } } : {}) }];
      const rows = await ExternalRecord.findAll({
        where,
        include,
        order: [["occurredAt", "DESC NULLS LAST"], ["updatedAt", "DESC"]],
        limit: 200
      });
      const statuses = String(d.statuses || "")
        .split(",")
        .map(norm)
        .filter(Boolean);
      const toObj = (r: any) => {
        const campos: Record<string, any> = {};
        (r.fields || []).forEach((f: any) => {
          campos[f.label] = f.value;
        });
        return {
          ...(r.data || {}),
          ...campos,
          campos,
          dados: r.data || {},
          id: r.externalId,
          tipo: r.kind,
          fonte: r.source?.key,
          titulo: r.title,
          subtitulo: r.subtitle,
          status: r.status,
          valor: r.amount === null ? null : Number(r.amount),
          data: r.occurredAt ? fmt(new Date(r.occurredAt)) : null,
          link: r.url
        };
      };
      const rules = Array.isArray(d.rules) ? d.rules.filter((x: any) => x && x.field) : [];
      const matches = rows
        .filter((r: any) => !statuses.length || statuses.includes(norm(r.status)))
        .map(toObj)
        .filter((o: any) => !rules.length || evalCondition(rules, d.match === "any" ? "any" : "all", { ...vars, event: o }));
      const found = matches.length > 0;
      const records = {
        ...(run.context?.records || {}),
        [node.id]: found ? { ...matches[0], quantidade: matches.length } : { quantidade: 0 }
      };
      await run.update({ context: { ...(run.context || {}), records } });
      return {
        handles: [found ? "found" : "not_found"],
        message: found
          ? `Encontrado: ${matches[0].titulo}${matches.length > 1 ? ` (+${matches.length - 1})` : ""}`
          : "Nenhum registro encontrado",
        data: { count: matches.length }
      };
    }

    case "http": {
      const headers: Record<string, string> = {};
      (Array.isArray(d.headers) ? d.headers : []).forEach((h: any) => {
        if (h?.key) headers[String(h.key)] = render(h.value, vars);
      });
      let data: any;
      if (d.body && !["GET", "DELETE"].includes(String(d.method).toUpperCase())) {
        const raw = render(d.body, vars);
        try {
          data = JSON.parse(raw);
          if (!headers["Content-Type"]) headers["Content-Type"] = "application/json";
        } catch (e) {
          data = raw;
        }
      }
      const res = await axios.request({
        method: String(d.method || "GET").toUpperCase() as any,
        url: render(d.url, vars),
        headers,
        data,
        timeout: 15000,
        validateStatus: () => true
      });
      if (res.status >= 500 || res.status === 429) {
        throw Object.assign(new Error(`HTTP ${res.status}`), { response: { status: res.status } });
      }
      const http = { ...(run.context?.http || {}), [node.id]: { status: res.status, data: res.data } };
      await run.update({ context: { ...(run.context || {}), http } });
      const ok = res.status >= 200 && res.status < 300;
      return { handles: [ok ? "ok" : "fail"], message: `HTTP ${res.status}`, data: { status: res.status } };
    }

    case "webhook": {
      const slug = norm(d.event || "custom").replace(/[^a-z0-9_]+/g, "_").replace(/^_|_$/g, "") || "custom";
      const delivered = await dispatchWebhookEvent(
        run.companyId,
        `flow.${slug}`,
        {
          flow: { id: run.flowId, name: flow?.name },
          runId: run.id,
          isTest: run.isTest,
          reference: run.reference,
          contact: { id: contact.id, name: contact.name, number: contact.number },
          dealId: run.dealId,
          ticketId: run.ticketId,
          event: run.context?.event || {},
          reply: run.context?.reply || null
        },
        { whatsappId: flow?.whatsappId || null }
      );
      return { handles: ["next"], message: `Webhook "flow.${slug}" entregue a ${delivered} destino(s)` };
    }

    default:
      return { handles: [], status: "skipped", message: `Bloco "${node.type}" ignorado` };
  }
}

// ---------------------------------------------------------------- tarefas

/** Executa uma tarefa já existente (com trava atômica). */
export async function executeTask(taskId: number): Promise<void> {
  const [claimed] = await FlowTask.update(
    { status: "processing" },
    { where: { id: taskId, status: "pending" } }
  );
  if (!claimed) return;
  const task = await FlowTask.findByPk(taskId);
  const run = await FlowRun.findByPk(task.runId, { include: [{ model: Contact }] });

  if (!run || FINAL.includes(run.status)) {
    await task.update({ status: "cancelled" });
    return;
  }
  const graph = await getRunGraph(run);
  const node = nodeById(graph, task.nodeId);
  if (!node) {
    await task.update({ status: "failed", lastError: "bloco não existe na versão" });
    await settleRun(run.id);
    return;
  }

  // Prazo de resposta venceu.
  if (task.kind === "timeout") {
    await task.update({ status: "done" });
    if (run.waitingNodeId !== node.id) return; // já respondeu
    const wasAgent = run.context?.agentWait?.nodeId === node.id;
    await run.update({
      waitingNodeId: null,
      status: "running",
      ...(wasAgent ? { context: { ...(run.context || {}), agentWait: null } } : {})
    });
    await log(run, node, "ok", wasAgent ? "Prazo do agente de IA terminou sem conclusão" : "Prazo para responder terminou", {
      kind: "timeout",
      handles: ["timeout"]
    });
    await scheduleTargets(run, graph, node, ["timeout"], new Date());
    await settleRun(run.id);
    kick(run.id);
    return;
  }

  const flow = await Flow.findByPk(run.flowId);

  // Janela de envio (só mensagens ao cliente; teste ignora).
  const isCustomerMessage =
    NODE_TYPES[node.type]?.customerMessage || (node.type === "ai_generate" && !!node.data?.send);
  if (isCustomerMessage && !run.isTest) {
    const allowed = nextAllowedTime(new Date(), flow?.sendWindow);
    if (allowed.getTime() - Date.now() > 1000) {
      await task.update({ status: "pending", runAt: allowed });
      await log(run, node, "waiting", `Fora do horário de envio; agendado para ${fmt(allowed)}`);
      return;
    }
  }

  try {
    const result = await runNode(run, flow, node, run.contact);
    await task.update({ status: "done", lastError: null });
    // handles = saídas seguidas (métricas de passagem e de condição/divisão)
    await log(run, node, result.status || (result.waitUntil ? "waiting" : "ok"), result.message, {
      ...(result.data || {}),
      handles: result.handles
    });

    if (result.waitUntil) {
      if (run.waitingNodeId && run.waitingNodeId !== node.id) {
        await log(run, node, "skipped", "Outra pergunta deste fluxo ainda aguardava resposta; ela foi substituída");
      }
      await run.reload();
      await run.update({
        waitingNodeId: node.id,
        status: "waiting",
        context: { ...(run.context || {}), askedAt: new Date().toISOString() }
      });
      await FlowTask.create({
        companyId: run.companyId,
        runId: run.id,
        nodeId: node.id,
        kind: "timeout",
        runAt: result.waitUntil,
        status: "pending"
      } as any);
    }
    await scheduleTargets(run, graph, node, result.handles, result.childrenAt || new Date());
  } catch (err: any) {
    const attempts = (task.attempts || 0) + 1;
    const message = err?.response?.data?.error?.message || err?.message || "erro";
    if (isTransient(err) && attempts < MAX_ATTEMPTS) {
      await task.update({
        status: "pending",
        attempts,
        lastError: message,
        runAt: new Date(Date.now() + attempts * 2 * 60 * 1000)
      });
      await log(run, node, "error", `Falhou (tentativa ${attempts}/${MAX_ATTEMPTS}), vai tentar de novo: ${message}`, {
        retry: true
      });
      return;
    }
    await task.update({ status: "failed", attempts, lastError: message });
    await log(run, node, "error", message, { final: true });
    if (outputsOf(node).includes("fail") && targetsOf(graph, node, "fail").length) {
      await scheduleTargets(run, graph, node, ["fail"], new Date());
    } else {
      // Sem caminho de falha: o ramo termina aqui (registra o erro na execução).
      await run.update({ lastError: `${node.type}: ${message}` });
    }
  }
  await settleRun(run.id);
}

/** Processa já as tarefas vencidas de uma execução (resposta rápida). */
export async function processRunNow(runId: number): Promise<void> {
  for (let i = 0; i < 50; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const due = await FlowTask.findAll({
      where: { runId, status: "pending", runAt: { [Op.lte]: new Date() } },
      order: [["runAt", "ASC"], ["id", "ASC"]],
      limit: 20
    });
    if (!due.length) return;
    for (const t of due) {
      // eslint-disable-next-line no-await-in-loop
      await executeTask(t.id).catch(err =>
        logger.error(`[Fluxos] erro na tarefa ${t.id}: ${err?.message}`)
      );
    }
  }
}

const kick = (runId: number): void => {
  setImmediate(() => {
    processRunNow(runId).catch(err => logger.error(`[Fluxos] erro ao processar run ${runId}: ${err?.message}`));
  });
};

/** Worker: tarefas vencidas de todas as execuções. */
export async function processDueTasks(limit = 200): Promise<number> {
  await FlowTask.update(
    { status: "pending" },
    { where: { status: "processing", updatedAt: { [Op.lt]: new Date(Date.now() - 10 * 60 * 1000) } } }
  );
  const due = await FlowTask.findAll({
    where: { status: "pending", runAt: { [Op.lte]: new Date() } },
    order: [["runAt", "ASC"], ["id", "ASC"]],
    limit
  });
  for (const t of due) {
    // eslint-disable-next-line no-await-in-loop
    await executeTask(t.id).catch(err => logger.error(`[Fluxos] erro na tarefa ${t.id}: ${err?.message}`));
  }
  return due.length;
}

// ---------------------------------------------------------------- início

export interface StartParams {
  flow: Flow;
  contact: Contact;
  version?: FlowVersion | null; // null + graph => teste (rascunho)
  graph?: FlowGraph;
  reference?: string | null;
  eventAt?: Date | null;
  payload?: Record<string, any>;
  dealId?: number | null;
  ticketId?: number | null;
  isTest?: boolean;
  startedBy?: number | null;
  depth?: number;
}

export interface StartResult {
  run?: FlowRun;
  skipped?: string;
}

export async function startRun(p: StartParams): Promise<StartResult> {
  const { flow, contact } = p;
  const depth = p.depth || 0;
  if (depth > MAX_DEPTH) return { skipped: "limite de fluxos encadeados atingido" };

  let graph: FlowGraph | null = null;
  let versionId: number | null = null;
  if (p.isTest) {
    graph = p.graph || flow.graph;
  } else {
    const version = p.version || (flow.publishedVersionId ? await FlowVersion.findByPk(flow.publishedVersionId) : null);
    if (!version) return { skipped: "fluxo sem versão publicada" };
    graph = version.graph;
    versionId = version.id;
  }
  const trigger = (graph?.nodes || []).find(n => NODE_TYPES[n.type]?.category === "trigger");
  if (!trigger) return { skipped: "fluxo sem gatilho" };

  const reference = p.reference ? String(p.reference).slice(0, 180) : null;
  const lockKey = p.isTest ? null : reference ? `f${flow.id}:r:${reference}` : `f${flow.id}:c:${contact.id}`;

  let run: FlowRun;
  try {
    run = await FlowRun.create({
      companyId: flow.companyId,
      flowId: flow.id,
      versionId,
      contactId: contact.id,
      dealId: p.dealId || null,
      ticketId: p.ticketId || null,
      reference,
      lockKey,
      status: "running",
      isTest: !!p.isTest,
      eventAt: p.eventAt || new Date(),
      context: {
        event: p.payload || {},
        http: {},
        reply: null,
        __depth: depth,
        ...(p.isTest ? { __graph: graph } : {})
      },
      startedBy: p.startedBy || null
    } as any);
  } catch (err: any) {
    if (err?.name === "SequelizeUniqueConstraintError") {
      return {
        skipped: reference
          ? `evento com referência "${reference}" já processado por este fluxo`
          : "cliente já está numa execução aberta deste fluxo"
      };
    }
    throw err;
  }

  await log(run, trigger, "ok", p.isTest ? "Execução de TESTE iniciada" : "Fluxo iniciado", {
    reference,
    payload: p.payload || {}
  });
  await scheduleTargets(run, graph, trigger, ["next"], new Date());
  await settleRun(run.id);
  logger.info(
    `[Fluxos] execução ${run.id} iniciada: fluxo "${flow.name}" (${flow.id}) contato ${contact.id}${reference ? ` ref=${reference}` : ""}${p.isTest ? " [TESTE]" : ""}`
  );
  kick(run.id);
  return { run };
}

export async function cancelRun(run: FlowRun, reason = "Cancelada"): Promise<void> {
  if (FINAL.includes(run.status)) return;
  await FlowTask.update(
    { status: "cancelled" },
    { where: { runId: run.id, status: { [Op.in]: ["pending", "processing"] } } }
  );
  await run.update({
    status: "cancelled",
    waitingNodeId: null,
    finishedAt: new Date(),
    lockKey: null,
    lastError: reason
  });
  await log(run, { id: "-", type: "run" }, "skipped", reason);
}

// ------------------------------------------------- agente de IA (fase 5)

export interface FlowAgentSession {
  runId: number;
  nodeId: string;
  agentId: number;
  goal: string;
}

/** O ticket está entregue a um agente por um fluxo? (usado pelo agente) */
export async function agentSessionFor(ticket: Ticket): Promise<FlowAgentSession | null> {
  if (!ticket?.contactId) return null;
  const runs = await FlowRun.findAll({
    where: { companyId: ticket.companyId, contactId: ticket.contactId, status: "waiting", waitingNodeId: { [Op.ne]: null } },
    order: [["updatedAt", "DESC"]],
    limit: 10
  });
  const run = runs.find(r => r.context?.agentWait && r.context.agentWait.nodeId === r.waitingNodeId &&
    Number(r.context.agentWait.ticketId) === Number(ticket.id));
  if (!run) return null;
  const w = run.context.agentWait;
  return { runId: run.id, nodeId: w.nodeId, agentId: Number(w.agentId), goal: String(w.goal || "") };
}

/** O agente concluiu o objetivo ou transferiu: o fluxo segue pela saída. */
export async function resumeAgentRun(
  runId: number,
  outcome: "goal" | "transferred",
  summary?: string
): Promise<boolean> {
  const run = await FlowRun.findByPk(runId);
  if (!run || run.status !== "waiting" || !run.context?.agentWait) return false;
  const graph = await getRunGraph(run);
  const node = nodeById(graph, run.context.agentWait.nodeId);
  if (!node || run.waitingNodeId !== node.id) return false;
  await FlowTask.update(
    { status: "cancelled" },
    { where: { runId: run.id, nodeId: node.id, kind: "timeout", status: "pending" } }
  );
  await run.update({
    waitingNodeId: null,
    status: "running",
    context: {
      ...(run.context || {}),
      agentWait: null,
      ai: { ...(run.context?.ai || {}), [node.id]: { resultado: outcome === "goal" ? "objetivo" : "transferiu", resumo: summary || "" } }
    }
  });
  await log(run, node, "ok", outcome === "goal" ? `Agente concluiu o objetivo${summary ? `: ${summary.slice(0, 200)}` : ""}` : "Agente transferiu para atendimento humano", {
    kind: "agent_result",
    handles: [outcome]
  });
  await scheduleTargets(run, graph, node, [outcome], new Date());
  await settleRun(run.id);
  kick(run.id);
  return true;
}

// ---------------------------------------------------------------- gatilhos

async function activeFlows(companyId: number, triggerType: string): Promise<Flow[]> {
  return Flow.findAll({
    where: { companyId, isActive: true, triggerType, publishedVersionId: { [Op.ne]: null } }
  });
}

/** Evento da API (ex.: O.S encerrada). Retorna o que foi iniciado/ignorado. */
export async function triggerApiEvent(
  companyId: number,
  eventKey: string,
  contact: Contact,
  opts: { reference?: string | null; eventAt?: Date | null; payload?: Record<string, any>; dealId?: number | null }
): Promise<{ started: any[]; skipped: any[]; stopped?: number }> {
  const stopped = await stopRunsFor(companyId, contact.id, { event: eventKey });
  const flows = (await activeFlows(companyId, "api")).filter(
    f => norm(f.triggerConfig?.eventKey) === norm(eventKey)
  );
  const started: any[] = [];
  const skipped: any[] = [];
  for (const flow of flows) {
    // eslint-disable-next-line no-await-in-loop
    const res = await startRun({
      flow,
      contact,
      reference: opts.reference,
      eventAt: opts.eventAt,
      payload: opts.payload,
      dealId: opts.dealId || null
    });
    if (res.run) started.push({ flowId: flow.id, flow: flow.name, runId: res.run.id });
    else skipped.push({ flowId: flow.id, flow: flow.name, reason: res.skipped });
  }
  if (!flows.length) skipped.push({ reason: `nenhum fluxo ativo para o evento "${eventKey}"` });
  return { started, skipped, stopped };
}

/**
 * Regras de parada (16/12/2026): encerra as execuções abertas do cliente nos
 * fluxos que pedem isso quando chega um evento (ex.: venda_faturada) ou um
 * negócio é ganho/perdido. Execução ligada a um negócio só para pelo PRÓPRIO
 * negócio; sem negócio, qualquer negócio do cliente vale. Nunca lança.
 */
export async function stopRunsFor(
  companyId: number,
  contactId: number,
  cause: { event?: string; dealId?: number; dealStatus?: "won" | "lost" }
): Promise<number> {
  try {
    const runs = await FlowRun.findAll({
      where: { companyId, contactId, isTest: false, status: { [Op.notIn]: FINAL } },
      include: [{ model: Flow, attributes: ["id", "name", "stopRules"] }]
    });
    let n = 0;
    for (const run of runs) {
      const rules = run.flow?.stopRules || {};
      let reason = "";
      if (cause.event) {
        const evs = (rules.events || []).map(norm);
        if (evs.includes(norm(cause.event))) reason = `Encerrada: chegou o evento "${cause.event}"`;
      } else if (cause.dealStatus) {
        const want = cause.dealStatus === "won" ? rules.dealWon : rules.dealLost;
        const sameDeal = !run.dealId || Number(run.dealId) === Number(cause.dealId);
        if (want && sameDeal) reason = cause.dealStatus === "won" ? "Encerrada: negócio ganho" : "Encerrada: negócio perdido";
      }
      if (reason) {
        // eslint-disable-next-line no-await-in-loop
        await cancelRun(run, reason);
        n += 1;
        logger.info(`[Fluxos] execução ${run.id} (${run.flow?.name}) ${reason.toLowerCase()}`);
      }
    }
    return n;
  } catch (err: any) {
    logger.error(`[Fluxos] erro nas regras de parada (contato ${contactId}): ${err?.message}`);
    return 0;
  }
}

/** Negócio criado / mudou de etapa / ganho / perdido. Nunca lança. */
export async function onDealEvent(
  companyId: number,
  kind: "created" | "stage_changed" | "won" | "lost",
  deal: CrmDeal,
  depth = 0
): Promise<void> {
  try {
    if (kind === "won" || kind === "lost") {
      await stopRunsFor(companyId, deal.contactId, { dealId: deal.id, dealStatus: kind });
      // eslint-disable-next-line global-require
      const { onVisitDealClosed } = require("../StoreVisitServices/StoreVisitService");
      await onVisitDealClosed(deal.id, kind);
    }
    const flows = (await activeFlows(companyId, "deal")).filter(f => {
      const c = f.triggerConfig || {};
      if (Number(c.pipelineId) !== Number(deal.pipelineId)) return false;
      if (c.on !== kind) return false;
      if ((kind === "stage_changed" || kind === "created") && c.stageId) {
        return Number(c.stageId) === Number(deal.stageId);
      }
      return true;
    });
    if (!flows.length) return;
    const contact = await Contact.findByPk(deal.contactId);
    if (!contact) return;
    for (const flow of flows) {
      // eslint-disable-next-line no-await-in-loop
      const res = await startRun({
        flow,
        contact,
        dealId: deal.id,
        ticketId: deal.ticketId || null,
        payload: { negocio_id: deal.id, negocio_titulo: deal.title, gatilho: kind },
        depth
      });
      if (res.skipped) {
        logger.info(`[Fluxos] gatilho de negócio ignorado no fluxo ${flow.id}: ${res.skipped}`);
      }
    }
  } catch (err: any) {
    logger.error(`[Fluxos] erro no gatilho de negócio (${kind}, negócio ${deal?.id}): ${err?.message}`);
  }
}

/**
 * Mensagem recebida do cliente: 1) responde uma pergunta/espera em andamento;
 * 2) senão, inicia fluxos com gatilho de mensagem. Retorna true quando o fluxo
 * "consumiu" a mensagem (aí a IA não responde essa mensagem).
 */
export async function handleInboundMessage(message: Message): Promise<boolean> {
  try {
    if (!message || message.fromMe) return false;
    const ticket = (message as any).ticket as Ticket | undefined;
    if (ticket?.isGroup) return false;
    const contactId = message.contactId || ticket?.contactId;
    if (!contactId) return false;
    const text = String(message.body || "").trim();

    // 1) Execuções aguardando resposta deste cliente. Uma mensagem responde
    // UMA execução: a da pergunta citada (resposta por botão cita o wamid) ou,
    // sem citação, a que está esperando há menos tempo.
    const waiting = await FlowRun.findAll({
      where: { contactId, status: "waiting", waitingNodeId: { [Op.ne]: null } },
      order: [["updatedAt", "DESC"]]
    });
    const quoted = (message as any).quotedMsgId as string | undefined;
    const byQuote = quoted ? waiting.filter(r => r.context?.waitWamid === quoted) : [];
    const candidates = byQuote.length ? byQuote : waiting;
    let consumed = false;
    for (const run of candidates) {
      // eslint-disable-next-line no-await-in-loop
      const graph = await getRunGraph(run);
      const node = nodeById(graph, run.waitingNodeId);
      if (!node) continue;
      // Conversa entregue a um agente de IA: a mensagem é dele, não do fluxo.
      if (node.type === "ai_agent") continue;
      let handle = "reply";
      let option: string | null = null;
      if (node.type === "ask") {
        const buttons: string[] = (node.data?.buttons || []).map((b: any) => String(b));
        let idx = buttons.findIndex(b => norm(b) === norm(text));
        if (idx < 0 && node.data?.mode === "text" && /^\d{1,2}$/.test(text)) idx = Number(text) - 1;
        if (idx >= 0 && idx < buttons.length) {
          handle = `opt_${idx}`;
          option = buttons[idx];
        } else {
          // Não é uma das opções: só consome se o fluxo tratar "outra
          // resposta". Senão continua esperando e a mensagem segue para a
          // IA/atendente (ex.: "qual o preço do Polo?" durante um PSI).
          if (!targetsOf(graph, node, "other").length) continue;
          handle = "other";
        }
      }
      // eslint-disable-next-line no-await-in-loop
      await FlowTask.update(
        { status: "cancelled" },
        { where: { runId: run.id, nodeId: node.id, kind: "timeout", status: "pending" } }
      );
      // eslint-disable-next-line no-await-in-loop
      await run.update({
        waitingNodeId: null,
        status: "running",
        ticketId: run.ticketId || message.ticketId,
        context: { ...(run.context || {}), waitWamid: null, reply: { text, option, at: new Date().toISOString() } }
      });
      // eslint-disable-next-line no-await-in-loop
      const askedAt = run.context?.askedAt ? new Date(run.context.askedAt).getTime() : NaN;
      // eslint-disable-next-line no-await-in-loop
      await log(run, node, "ok", option ? `Cliente respondeu: "${option}"` : `Cliente respondeu: "${text.slice(0, 200)}"`, {
        kind: "reply",
        handles: [handle],
        option,
        responseMs: Number.isNaN(askedAt) ? null : Date.now() - askedAt
      });
      // eslint-disable-next-line no-await-in-loop
      await scheduleTargets(run, graph, node, [handle], new Date());
      // eslint-disable-next-line no-await-in-loop
      await settleRun(run.id);
      kick(run.id);
      consumed = true;
      break;
    }
    if (consumed) return true;

    // 2) Fluxos com gatilho de mensagem.
    const companyId = message.companyId;
    const flows = (await activeFlows(companyId, "message")).filter(f => {
      const c = f.triggerConfig || {};
      if (c.whatsappId && Number(c.whatsappId) !== Number(ticket?.whatsappId)) return false;
      if (c.match === "keywords") {
        const words = (c.keywords || []).map(norm).filter(Boolean);
        return words.some((w: string) => norm(text).includes(w));
      }
      return true;
    });
    if (!flows.length) return false;
    const contact = await Contact.findByPk(contactId);
    if (!contact) return false;
    let started = false;
    for (const flow of flows) {
      // eslint-disable-next-line no-await-in-loop
      const res = await startRun({
        flow,
        contact,
        ticketId: message.ticketId,
        payload: { mensagem: text }
      });
      if (res.run) started = true;
    }
    return started;
  } catch (err: any) {
    logger.error(`[Fluxos] erro ao tratar mensagem recebida (${message?.id}): ${err?.message}`);
    return false;
  }
}
