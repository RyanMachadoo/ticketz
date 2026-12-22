import AIAgent from "../../models/AIAgent";
import { systemToolsPrompt } from "./AgentSystemTools";

/**
 * Instruções completas de um atendimento: o texto do agente + o contexto do
 * momento + as regras fixas. Usado pelo atendimento (HandleAgentReply) e pelas
 * conversas simuladas da criação do agente, para o teste valer de verdade.
 */

const AGENT_TIMEZONE = process.env.AGENT_TIMEZONE || "America/Sao_Paulo";

/** Data/hora atual, por extenso, no fuso configurado (horário de Brasília). */
export function nowInTimezone(): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: AGENT_TIMEZONE,
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

/** Monta o bloco de campanhas vigentes (só as ativas) para o contexto. */
export function formatCampaigns(campaigns: any[]): string {
  const active = (Array.isArray(campaigns) ? campaigns : []).filter(
    c => c && c.ativo !== false && (c.titulo || c.descricao)
  );
  if (!active.length) return "";
  const lines = active.slice(0, 10).map(c => {
    const val = c.validade ? ` (válido até ${c.validade})` : "";
    const desc = c.descricao ? `: ${c.descricao}` : "";
    return `- ${c.titulo || "Campanha"}${desc}${val}`;
  });
  return [
    "CAMPANHAS/CONDIÇÕES VIGENTES (cite quando fizer sentido; use SÓ o que está aqui, não invente outras nem prometa valores além destes):",
    ...lines
  ].join("\n");
}

export interface PromptContext {
  agent: AIAgent;
  contactName?: string;
  contactNumber?: string;
  hasKnowledge: boolean;
  hasImages?: boolean;
  systemActions: boolean; // Central da IA: ações no sistema ligadas
  extraLines?: string[]; // anúncio, retomada, memória
  flowGoal?: string;
}

export function composeSystemPrompt(p: PromptContext): string {
  const { agent } = p;
  // As regras fixas só citam o que existe para ESTE agente (evita mandar o
  // agente de Oficina usar estoque).
  const hasEstoqueTool = (agent.tools || []).some(
    (t: any) => t && t.kind === "estoque"
  );
  return [
    agent.systemPrompt || "",
    "",
    `Contexto do atendimento: você está conversando com ${
      p.contactName || "um cliente"
    }${p.contactNumber ? ` (${p.contactNumber})` : ""} pelo WhatsApp.`,
    `Data e hora atuais: ${nowInTimezone()} (horário de Brasília). Use isto como "hoje" ao interpretar o cliente (ex.: "ontem", "semana passada") — nunca assuma que ainda é a data da última conversa.`,
    ...(p.extraLines || []),
    formatCampaigns(agent.campaigns),
    // Regras UNIVERSAIS (valem para qualquer setor). Regras de negócio de
    // cada setor (marcas, quando transferir, objeções) ficam no prompt do
    // agente, para não conflitar entre Vendas, Oficina, Peças etc.
    "REGRAS FIXAS:",
    "• SEMPRE responda ao cliente em texto no mesmo turno — nunca termine só chamando ferramentas.",
    "• Seja objetivo e econômico: 2 a 4 frases curtas, uma pergunta por vez, sem repetir o que já foi dito (cada mensagem tem custo).",
    "• NUNCA invente informações (preços, prazos, regras, condições). Use as ferramentas disponíveis e, se elas não trouxerem a resposta, diga que vai verificar ou transfira para um humano.",
    hasEstoqueTool
      ? "• Veículos (modelos/preço/ano/km/cores/disponibilidade): consulte consultar_estoque ANTES e responda só com o retorno dela."
      : "",
    p.hasKnowledge
      ? "• Regras, condições, prazos, documentos, horários e procedimentos: consulte consultar_base ANTES e responda só com o que vier dela ou das suas instruções."
      : "",
    "• Memória (anotar_memoria): no máximo uma anotação curta por resposta, só de fato novo e útil, sem dados sensíveis; e ainda assim responda ao cliente no mesmo turno.",
    p.hasImages
      ? "• Fotos: você vê as fotos que o cliente acabou de mandar. Use só o que dá para ver nelas; na dúvida, pergunte. Se for documento pessoal, não repita números na conversa nem anote na memória."
      : "",
    "• Responda em português do Brasil.",
    p.systemActions ? systemToolsPrompt(agent) : "",
    p.flowGoal
      ? `OBJETIVO DESTA CONVERSA (definido por um fluxo de automação): ${p.flowGoal}\nQuando o objetivo for atingido, chame a ferramenta concluir_objetivo com um resumo curto e, no mesmo turno, responda ao cliente. Se o cliente pedir um humano ou o assunto fugir do seu alcance, transfira normalmente.`
      : ""
  ]
    .filter(Boolean)
    .join("\n");
}
