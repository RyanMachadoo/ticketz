import { FlowGraph, FlowNode } from "../../models/Flow";

/**
 * Catálogo de blocos do editor de fluxos (validado com o Ryan em 27/11/2026:
 * gatilhos, tempo e condições, WhatsApp e CRM, integração).
 *
 * Cada bloco tem saídas (handles). As ligações (edges) saem de uma saída e
 * entram num bloco. Um bloco pode ter várias ligações saindo da mesma saída:
 * os caminhos seguem em paralelo.
 */
export type NodeCategory = "trigger" | "logic" | "whatsapp" | "crm" | "integration" | "ai";

export interface NodeTypeDef {
  category: NodeCategory;
  // Saídas fixas. Blocos com saídas dinâmicas (pergunta) calculam em outputsOf.
  outputs: string[];
  // Envia mensagem ao CLIENTE (respeita a janela de horário).
  customerMessage?: boolean;
}

export const NODE_TYPES: Record<string, NodeTypeDef> = {
  // Gatilhos (exatamente 1 por fluxo)
  trigger_api: { category: "trigger", outputs: ["next"] },
  trigger_deal: { category: "trigger", outputs: ["next"] },
  trigger_message: { category: "trigger", outputs: ["next"] },
  trigger_manual: { category: "trigger", outputs: ["next"] },
  // Tempo e condições
  wait: { category: "logic", outputs: ["next"] },
  wait_reply: { category: "logic", outputs: ["reply", "timeout"] },
  condition: { category: "logic", outputs: ["yes", "no"] },
  split: { category: "logic", outputs: ["a", "b"] },
  // WhatsApp
  send_template: { category: "whatsapp", outputs: ["next", "fail"], customerMessage: true },
  send_text: { category: "whatsapp", outputs: ["next", "fail"], customerMessage: true },
  ask: { category: "whatsapp", outputs: [], customerMessage: true },
  notify: { category: "whatsapp", outputs: ["next", "fail"] },
  transfer: { category: "whatsapp", outputs: ["next", "fail"] },
  // CRM
  deal_create: { category: "crm", outputs: ["next", "fail"] },
  deal_move: { category: "crm", outputs: ["next", "fail"] },
  deal_assign: { category: "crm", outputs: ["next", "fail"] },
  tag: { category: "crm", outputs: ["next", "fail"] },
  // Fase 4: consulta os registros dos sistemas (Bravos, Newcon, Locadora...)
  consult: { category: "crm", outputs: ["found", "not_found"] },
  // IA (fase 5): usam um agente cadastrado (chave, modelo, tom)
  ai_classify: { category: "ai", outputs: [] }, // saídas dinâmicas: cat_i + other + fail
  ai_generate: { category: "ai", outputs: ["next", "fail"] },
  ai_extract: { category: "ai", outputs: ["next", "fail"] },
  ai_agent: { category: "ai", outputs: ["goal", "transferred", "timeout"] },
  // Integração
  http: { category: "integration", outputs: ["ok", "fail"] },
  webhook: { category: "integration", outputs: ["next"] }
};

export const TRIGGER_TYPES = Object.keys(NODE_TYPES).filter(
  t => NODE_TYPES[t].category === "trigger"
);

/** trigger_api -> "api" (é o que fica em Flow.triggerType). */
export const triggerKind = (nodeType: string): string =>
  nodeType.replace(/^trigger_/, "");

/** Saídas de um bloco (a pergunta tem uma saída por opção + outra + prazo). */
export function outputsOf(node: FlowNode): string[] {
  if (node.type === "ai_classify") {
    const cats = Array.isArray(node.data?.categories) ? node.data.categories : [];
    return [...cats.map((_: any, i: number) => `cat_${i}`), "other", "fail"];
  }
  if (node.type === "ask") {
    const buttons = Array.isArray(node.data?.buttons) ? node.data.buttons : [];
    return [...buttons.map((_: any, i: number) => `opt_${i}`), "other", "timeout"];
  }
  return NODE_TYPES[node.type]?.outputs || [];
}

const UNITS = ["minutes", "hours", "days"];

export interface ValidationIssue {
  nodeId?: string;
  message: string;
}

const need = (cond: any, issues: ValidationIssue[], nodeId: string, message: string) => {
  if (!cond) issues.push({ nodeId, message });
};

/** Valida a configuração de um bloco (o que é obrigatório para publicar). */
function validateNode(node: FlowNode, issues: ValidationIssue[]): void {
  const d = node.data || {};
  const id = node.id;
  switch (node.type) {
    case "trigger_api":
      need(/^[a-z0-9_.-]{2,60}$/i.test(String(d.eventKey || "")), issues, id,
        "Gatilho de API: informe o nome do evento (ex.: os_encerrada).");
      break;
    case "trigger_deal":
      need(d.pipelineId, issues, id, "Gatilho de negócio: escolha o funil.");
      need(["created", "stage_changed", "won", "lost"].includes(d.on), issues, id,
        "Gatilho de negócio: escolha quando dispara.");
      break;
    case "trigger_message":
      if (d.match === "keywords") {
        need(Array.isArray(d.keywords) && d.keywords.some((k: string) => String(k).trim()), issues, id,
          "Gatilho de mensagem: informe ao menos uma palavra-chave.");
      }
      break;
    case "wait":
      need(Number(d.amount) > 0 && UNITS.includes(d.unit), issues, id, "Esperar: informe o tempo.");
      break;
    case "wait_reply":
      need(Number(d.timeoutAmount) > 0 && UNITS.includes(d.timeoutUnit), issues, id,
        "Aguardar resposta: informe o prazo.");
      break;
    case "condition":
      need(Array.isArray(d.rules) && d.rules.length > 0 && d.rules.every((r: any) => r?.field && r?.op),
        issues, id, "Condição: monte pelo menos uma regra completa.");
      break;
    case "split":
      need(Number(d.percentA) >= 1 && Number(d.percentA) <= 99, issues, id, "Divisão A/B: percentual entre 1 e 99.");
      break;
    case "send_template":
      need(d.templateName, issues, id, "Enviar template: escolha o template.");
      break;
    case "send_text":
      need(String(d.text || "").trim(), issues, id, "Enviar texto: escreva a mensagem.");
      break;
    case "ask":
      if (d.mode === "text") {
        need(String(d.text || "").trim(), issues, id, "Pergunta: escreva o texto da pergunta.");
      } else {
        need(d.templateName, issues, id, "Pergunta: escolha o template com botões.");
      }
      need(Array.isArray(d.buttons) && d.buttons.length > 0 && d.buttons.length <= 10, issues, id,
        "Pergunta: informe as opções de resposta (1 a 10).");
      need(Number(d.timeoutAmount) > 0 && UNITS.includes(d.timeoutUnit), issues, id,
        "Pergunta: informe o prazo para responder.");
      break;
    case "notify":
      need(d.target === "quality" || d.target === "owner" || /\d{10,}/.test(String(d.number || "").replace(/\D/g, "")), issues, id,
        "Avisar responsável: escolha qualidade, vendedor dono do cliente ou informe o número.");
      need(d.target === "quality" || String(d.text || "").trim(), issues, id, "Avisar responsável: escreva a mensagem.");
      break;
    case "transfer":
      need(d.mode === "rodizio" || (d.mode === "queue" && d.queueId), issues, id,
        "Transferir: escolha vendedor (dono da carteira ou rodízio) ou uma fila.");
      break;
    case "deal_create":
      need(d.pipelineId && d.stageId, issues, id, "Criar negócio: escolha funil e etapa.");
      break;
    case "deal_move":
      need(d.stageId, issues, id, "Mover negócio: escolha a etapa.");
      break;
    case "deal_assign":
      need(d.userId, issues, id, "Atribuir responsável: escolha o usuário.");
      break;
    case "tag":
      need(d.tagId, issues, id, "Aplicar tag: escolha a tag.");
      break;
    case "ai_classify": {
      need(Number(d.agentId) > 0, issues, id, "IA classificar: escolha o agente de IA.");
      const cats = Array.isArray(d.categories) ? d.categories : [];
      need(cats.length >= 2 && cats.length <= 8 && cats.every((c: any) => String(c?.label || "").trim()), issues, id,
        "IA classificar: informe de 2 a 8 categorias com nome.");
      need(d.input !== "custom" || String(d.text || "").trim(), issues, id, "IA classificar: informe o texto a classificar.");
      break;
    }
    case "ai_generate":
      need(Number(d.agentId) > 0, issues, id, "IA gerar mensagem: escolha o agente de IA.");
      need(String(d.instructions || "").trim(), issues, id, "IA gerar mensagem: escreva as instruções.");
      break;
    case "ai_extract": {
      need(Number(d.agentId) > 0, issues, id, "IA extrair dados: escolha o agente de IA.");
      const fields = Array.isArray(d.fields) ? d.fields : [];
      need(fields.length >= 1 && fields.length <= 15 && fields.every((f: any) => /^[a-zA-Z_][a-zA-Z0-9_]{0,40}$/.test(String(f?.key || ""))),
        issues, id, "IA extrair dados: informe de 1 a 15 campos (nome sem espaços, ex.: modelo_interesse).");
      need(d.input !== "custom" || String(d.text || "").trim(), issues, id, "IA extrair dados: informe o texto.");
      break;
    }
    case "ai_agent":
      need(Number(d.agentId) > 0, issues, id, "Passar para agente: escolha o agente de IA.");
      need(String(d.goal || "").trim(), issues, id, "Passar para agente: descreva o objetivo.");
      need(Number(d.timeoutAmount) > 0 && UNITS.includes(d.timeoutUnit), issues, id, "Passar para agente: informe o prazo.");
      break;
    case "consult":
      need(/^[a-z0-9_]{2,40}$/.test(String(d.kind || "")), issues, id,
        "Consultar sistema: escolha o tipo de registro.");
      need(d.withinDays === undefined || d.withinDays === null || d.withinDays === "" || Number(d.withinDays) > 0,
        issues, id, "Consultar sistema: o período em dias deve ser maior que zero.");
      need(!(Array.isArray(d.rules) && d.rules.some((r: any) => !String(r?.field || "").trim() || !r?.op)), issues, id,
        "Consultar sistema: complete ou remova as regras vazias.");
      break;
    case "http":
      need(/^https?:\/\//i.test(String(d.url || "")), issues, id, "Chamar API: informe a URL (http/https).");
      need(["GET", "POST", "PUT", "PATCH", "DELETE"].includes(String(d.method || "").toUpperCase()), issues, id,
        "Chamar API: escolha o método.");
      break;
    default:
      break;
  }
}

/**
 * Validação para PUBLICAR: 1 gatilho, tipos conhecidos, ligações válidas,
 * configurações obrigatórias e todo bloco alcançável a partir do gatilho.
 */
export function validateGraph(graph: FlowGraph): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const nodes = Array.isArray(graph?.nodes) ? graph.nodes : [];
  const edges = Array.isArray(graph?.edges) ? graph.edges : [];

  const unknown = nodes.filter(n => !NODE_TYPES[n.type]);
  unknown.forEach(n => issues.push({ nodeId: n.id, message: `Bloco desconhecido: ${n.type}` }));

  const triggers = nodes.filter(n => NODE_TYPES[n.type]?.category === "trigger");
  if (triggers.length !== 1) {
    issues.push({ message: "O fluxo precisa de exatamente 1 gatilho." });
  }
  if (nodes.length < 2) {
    issues.push({ message: "Adicione pelo menos um bloco depois do gatilho." });
  }

  const ids = new Set(nodes.map(n => n.id));
  if (ids.size !== nodes.length) issues.push({ message: "Há blocos com identificador repetido." });

  edges.forEach(e => {
    const src = nodes.find(n => n.id === e.source);
    if (!src || !ids.has(e.target)) {
      issues.push({ message: "Há uma ligação apontando para um bloco que não existe." });
      return;
    }
    if (!outputsOf(src).includes(String(e.sourceHandle || outputsOf(src)[0]))) {
      issues.push({ nodeId: src.id, message: "Há uma ligação saindo de uma saída inválida." });
    }
    const tgt = nodes.find(n => n.id === e.target);
    if (tgt && NODE_TYPES[tgt.type]?.category === "trigger") {
      issues.push({ nodeId: tgt.id, message: "Nenhuma ligação pode entrar no gatilho." });
    }
  });

  nodes.forEach(n => validateNode(n, issues));

  // Alcançáveis a partir do gatilho.
  if (triggers.length === 1) {
    const seen = new Set<string>([triggers[0].id]);
    const stack = [triggers[0].id];
    while (stack.length) {
      const cur = stack.pop() as string;
      edges.filter(e => e.source === cur).forEach(e => {
        if (!seen.has(e.target)) {
          seen.add(e.target);
          stack.push(e.target);
        }
      });
    }
    nodes
      .filter(n => !seen.has(n.id))
      .forEach(n => issues.push({ nodeId: n.id, message: "Bloco solto: não está ligado ao gatilho." }));
  }

  return issues;
}

/** Sanitiza o desenho vindo do editor (só campos conhecidos). */
export function sanitizeGraph(input: any): FlowGraph {
  const nodes = (Array.isArray(input?.nodes) ? input.nodes : [])
    .filter((n: any) => n && typeof n.id === "string" && typeof n.type === "string")
    .slice(0, 300)
    .map((n: any) => ({
      id: String(n.id).slice(0, 64),
      type: String(n.type).slice(0, 40),
      position: {
        x: Number(n.position?.x) || 0,
        y: Number(n.position?.y) || 0
      },
      data: n.data && typeof n.data === "object" ? n.data : {}
    }));
  const edges = (Array.isArray(input?.edges) ? input.edges : [])
    .filter((e: any) => e && e.source && e.target)
    .slice(0, 600)
    .map((e: any, i: number) => ({
      id: String(e.id || `e${i}`).slice(0, 80),
      source: String(e.source),
      sourceHandle: e.sourceHandle ? String(e.sourceHandle) : null,
      target: String(e.target)
    }));
  return { nodes, edges };
}

export const UNIT_MS: Record<string, number> = {
  minutes: 60 * 1000,
  hours: 60 * 60 * 1000,
  days: 24 * 60 * 60 * 1000
};
