import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import ContactTag from "../../models/ContactTag";
import ContactCustomField from "../../models/ContactCustomField";
import CrmDeal from "../../models/CrmDeal";
import CrmPipeline from "../../models/CrmPipeline";
import CrmStage from "../../models/CrmStage";
import CrmTask from "../../models/CrmTask";
import ExternalRecord from "../../models/ExternalRecord";
import Flow from "../../models/Flow";
import Tag from "../../models/Tag";
import Ticket from "../../models/Ticket";
import TicketNote from "../../models/TicketNote";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import AIAgent from "../../models/AIAgent";
import AgentApproval from "../../models/AgentApproval";
import { getIO } from "../../libs/socket";
import { emitContact } from "../../helpers/emitScoped";
import { can, getAccess, isTeammate } from "../AccessServices/AccessService";
import { logger } from "../../utils/logger";
import { getOwner, setOwner } from "../WalletServices/WalletService";
import {
  prettyPhone,
  sendTeamNotice
} from "../TeamNotifyServices/TeamNotifyService";
import { norm } from "../FlowServices/flowRuntime";

/**
 * Agente de IA no sistema todo (18/12/2026, validado com o Ryan).
 *
 * Ferramentas internas que o agente pode usar no atendimento (e nos fluxos
 * com o bloco "IA: agente"). Cada agente liga cada ferramenta em:
 *   off      — desligada
 *   auto     — a IA executa sozinha
 *   approval — vira pendência em "Aprovações da IA"; o responsável aprova
 * Tudo que a IA faz fica registrado (traces, histórico do negócio e notas).
 */

export type SystemToolMode = "off" | "auto" | "approval";

export const SYSTEM_TOOL_KEYS = [
  "consultar_cliente",
  "negocio_salvar",
  "negocio_mover_etapa",
  "negocio_ganho",
  "negocio_perdido",
  "contato_atualizar",
  "etiquetas_alterar",
  "nota_registrar",
  "tarefa_criar",
  "fluxo_iniciar",
  "template_enviar",
  "carteira_definir_dono",
  "agenda_consultar",
  "agendamento_marcar",
  "agendamento_remarcar",
  "agendamento_cancelar"
] as const;
export type SystemToolKey = (typeof SYSTEM_TOOL_KEYS)[number];

/** Recomendado: tudo automático, menos as ações sensíveis (validado). */
export const RECOMMENDED_MODES: Record<SystemToolKey, SystemToolMode> = {
  consultar_cliente: "auto",
  negocio_salvar: "auto",
  negocio_mover_etapa: "auto",
  negocio_ganho: "auto",
  negocio_perdido: "approval",
  contato_atualizar: "auto",
  etiquetas_alterar: "auto",
  nota_registrar: "auto",
  tarefa_criar: "auto",
  fluxo_iniciar: "auto",
  template_enviar: "approval",
  carteira_definir_dono: "approval",
  // Agendamentos (18/12/2026, validado): a IA marca direto nos horários livres.
  agenda_consultar: "auto",
  agendamento_marcar: "auto",
  agendamento_remarcar: "auto",
  agendamento_cancelar: "auto"
};

// Só leitura: nunca precisa de aprovação.
const READ_ONLY: string[] = ["consultar_cliente", "agenda_consultar"];

const AGENDA_TOOLS: SystemToolKey[] = [
  "agenda_consultar",
  "agendamento_marcar",
  "agendamento_remarcar",
  "agendamento_cancelar"
];

export const isSystemTool = (name: string): boolean =>
  (SYSTEM_TOOL_KEYS as readonly string[]).includes(name);

export function sanitizeSystemTools(raw: any): Record<string, SystemToolMode> {
  const out: Record<string, SystemToolMode> = {};
  if (!raw || typeof raw !== "object") return out;
  SYSTEM_TOOL_KEYS.forEach(k => {
    const v = raw[k];
    if (v === "auto" || v === "approval") {
      out[k] = READ_ONLY.includes(k) ? "auto" : v;
    }
  });
  return out;
}

export const modeOf = (
  agent: AIAgent | null | undefined,
  tool: string
): SystemToolMode => {
  const m = (agent?.systemTools || {})[tool];
  return m === "auto" || m === "approval" ? m : "off";
};

export const hasSystemTools = (agent: AIAgent | null | undefined): boolean =>
  SYSTEM_TOOL_KEYS.some(k => modeOf(agent, k) !== "off");

/* ------------------------------------------------------------------ */
/* Contexto e utilitários                                              */
/* ------------------------------------------------------------------ */

export interface SystemToolContext {
  companyId: number;
  ticketId: number | null;
  contactId: number | null;
  agentId: number | null;
  agentName?: string;
  // CRM no atendimento humano (22/12/2026): a IA só observa. Não desfaz o que
  // a equipe fez (título, etapa anterior, negócio fechado).
  observer?: boolean;
  defaultAssigneeId?: number | null; // tarefa sem responsável vai para ele
}

export interface SystemToolResult {
  content: string;
  isError: boolean;
  transferred?: boolean;
}

const ok = (content: string): SystemToolResult => ({ content, isError: false });
const fail = (content: string): SystemToolResult => ({
  content,
  isError: true
});

const str = (v: any, max = 500) =>
  String(v ?? "")
    .trim()
    .slice(0, max);

const same = (a: any, b: any) => norm(a) === norm(b);
// Casa por nome exato (sem acento/caixa) e, se não achar, por "contém".
function findByName<T>(
  list: T[],
  name: string,
  get: (t: T) => string
): T | null {
  const n = norm(name);
  if (!n) return null;
  return (
    list.find(t => norm(get(t)) === n) ||
    list.find(t => norm(get(t)).includes(n) || n.includes(norm(get(t)))) ||
    null
  );
}

const money = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? `R$ ${n.toLocaleString("pt-BR")}` : "";
};

const fmtDate = (d: any) =>
  d
    ? new Date(new Date(d).getTime() - 3 * 3600e3)
        .toISOString()
        .slice(0, 16)
        .replace("T", " ")
    : "";

async function loadContact(ctx: SystemToolContext): Promise<Contact> {
  if (!ctx.contactId) throw new AppError("Sem cliente nesta conversa.", 400);
  const contact = await Contact.findOne({
    where: { id: ctx.contactId, companyId: ctx.companyId }
  });
  if (!contact) throw new AppError("Cliente não encontrado.", 404);
  return contact;
}

async function pipelinesWithStages(companyId: number) {
  return CrmPipeline.findAll({
    where: { companyId },
    include: [{ model: CrmStage }],
    order: [["position", "ASC"]]
  });
}

/** Negócio informado (do próprio cliente) ou o aberto mais recente dele. */
async function resolveDeal(
  ctx: SystemToolContext,
  dealId: any
): Promise<CrmDeal | null> {
  const id = Number(dealId);
  if (Number.isInteger(id) && id > 0) {
    const deal = await CrmDeal.findOne({
      where: { id, companyId: ctx.companyId }
    });
    if (!deal || deal.contactId !== ctx.contactId)
      throw new AppError(`Negócio #${id} não é deste cliente.`, 400);
    return deal;
  }
  return CrmDeal.findOne({
    where: {
      companyId: ctx.companyId,
      contactId: ctx.contactId,
      status: "open"
    },
    order: [["updatedAt", "DESC"]]
  });
}

/** Usuário pelo nome; nome ambíguo (dois "Bruno") pede o nome completo. */
function findUser(users: User[], name: string): User {
  const n = norm(name);
  const exact = users.filter(u => norm(u.name) === n);
  if (exact.length === 1) return exact[0];
  const starts = users.filter(u => norm(u.name).startsWith(n));
  const pool = starts.length
    ? starts
    : users.filter(u => norm(u.name).includes(n));
  const sellersFirst =
    pool.filter(u => u.isSeller).length === 1
      ? pool.filter(u => u.isSeller)
      : pool;
  if (sellersFirst.length === 1) return sellersFirst[0];
  if (!pool.length)
    throw new AppError(`Usuário "${name}" não encontrado.`, 400);
  throw new AppError(
    `Mais de um usuário com esse nome: ${pool
      .slice(0, 5)
      .map(u => u.name)
      .join(", ")}. Use o nome completo.`,
    400
  );
}

async function companyUsers(companyId: number) {
  return User.findAll({
    where: { companyId },
    attributes: ["id", "name", "profile", "whatsappNumber", "isSeller"]
  });
}

const by = (ctx: SystemToolContext) =>
  `🤖 IA${ctx.agentName ? ` (${ctx.agentName})` : ""}`;

/** Agora em Brasília, para o modelo calcular datas ("amanhã às 10h"). */
export const nowBrasilia = () => {
  const d = new Date(Date.now() - 3 * 3600e3);
  const days = [
    "domingo",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sábado"
  ];
  return `${days[d.getUTCDay()]}, ${d.toISOString().slice(0, 16).replace("T", " ")} (horário de Brasília, UTC-3)`;
};

/** "2026-12-20T10:00", "2026-12-20 10:00", com ou sem fuso (padrão Brasília). */
export function parseDue(raw: any): Date | null {
  const s = str(raw, 40);
  const m = s.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?(Z|[+-]\d{2}:?\d{2})?$/
  );
  if (!m) return null;
  const [, y, mo, d, h = "09", mi = "00", tz] = m;
  const iso = `${y}-${mo}-${d}T${h}:${mi}:00${tz ? (tz === "Z" ? "Z" : tz.length === 5 ? `${tz.slice(0, 3)}:${tz.slice(3)}` : tz) : "-03:00"}`;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

/* ------------------------------------------------------------------ */
/* Definições (formato Anthropic), com os dados da empresa             */
/* ------------------------------------------------------------------ */

const obj = (properties: Record<string, any>, required: string[] = []) => ({
  type: "object",
  properties,
  required
});
const s = (description: string) => ({ type: "string", description });
const n = (description: string) => ({ type: "number", description });
const arr = (description: string) => ({
  type: "array",
  items: { type: "string" },
  description
});

export async function buildSystemTools(
  agent: AIAgent,
  ctx: { companyId: number; ticketId?: number | null }
): Promise<any[]> {
  if (!hasSystemTools(agent)) return [];
  // Central da IA (18/12/2026): ações no sistema desligadas = sem ferramentas.
  // eslint-disable-next-line global-require
  const { aiEnabled } = require("../AIControlServices/AiControlService");
  if (!(await aiEnabled(ctx.companyId, "systemActions"))) return [];
  const on = (k: SystemToolKey) => modeOf(agent, k) !== "off";
  const approvalNote = (k: SystemToolKey) =>
    modeOf(agent, k) === "approval"
      ? " ATENÇÃO: esta ação precisa de aprovação humana — ela fica pendente; diga ao cliente que vai confirmar, sem afirmar que já foi feito."
      : "";

  const [pipelines, tags, users, manualFlows, ticket] = await Promise.all([
    on("negocio_salvar") || on("negocio_mover_etapa") || on("negocio_perdido")
      ? pipelinesWithStages(ctx.companyId)
      : Promise.resolve([] as CrmPipeline[]),
    on("etiquetas_alterar")
      ? Tag.findAll({
          where: { companyId: ctx.companyId },
          attributes: ["name"],
          limit: 80,
          order: [["name", "ASC"]]
        })
      : Promise.resolve([] as Tag[]),
    on("tarefa_criar") || on("carteira_definir_dono")
      ? companyUsers(ctx.companyId)
      : Promise.resolve([] as User[]),
    on("fluxo_iniciar")
      ? Flow.findAll({
          where: {
            companyId: ctx.companyId,
            isActive: true,
            triggerType: "manual"
          },
          attributes: ["id", "name", "description"],
          order: [["name", "ASC"]]
        })
      : Promise.resolve([] as Flow[]),
    on("template_enviar") && ctx.ticketId
      ? Ticket.findByPk(ctx.ticketId, {
          include: [{ model: Whatsapp, as: "whatsapp" }]
        })
      : Promise.resolve(null as Ticket | null)
  ]);

  // Agendamentos: tipos ativos, carros de test-drive e os do cliente.
  let agendaTypes = "";
  let agendaCars = "";
  let agendaMine = "";
  if (AGENDA_TOOLS.some(on)) {
    try {
      // eslint-disable-next-line global-require
      const AS = require("../AppointmentServices/AppointmentService");
      const st = await AS.settings(ctx.companyId);
      agendaTypes = st.types
        .filter((t: any) => t.isActive)
        .map((t: any) => `"${t.name}" (${t.durationMinutes} min${t.location ? `, ${t.location}` : ""})`)
        .join(", ");
      agendaCars = st.cars
        .filter((c: any) => c.isActive)
        .map((c: any) => c.name)
        .join(", ");
      const tk = ctx.ticketId
        ? await Ticket.findByPk(ctx.ticketId, { attributes: ["contactId"] })
        : null;
      if (tk?.contactId) {
        const mine = await AS.upcomingForContact(ctx.companyId, tk.contactId);
        agendaMine = mine.map((a: any) => `#${a.id} ${AS.describe(a)}`).join("; ");
      }
    } catch (e) {
      // best-effort
    }
  }

  const funis = pipelines
    .map(p => {
      const stages = (p.stages || [])
        .sort((a, b) => a.position - b.position)
        .map(
          st =>
            `${st.name}${st.kind === "won" ? " [ganho]" : st.kind === "lost" ? " [perdido]" : ""}`
        )
        .join(", ");
      const reasons = (p.lostReasons || []).length
        ? ` | motivos de perda: ${p.lostReasons.join("; ")}`
        : "";
      return `• ${p.name}: ${stages}${reasons}`;
    })
    .join("\n");
  const sellers = users
    .filter(u => u.isSeller || u.profile === "admin")
    .map(u => u.name)
    .join(", ");

  let templates = "";
  if (
    on("template_enviar") &&
    ticket?.whatsapp?.channel === "whatsapp_oficial"
  ) {
    try {
      // eslint-disable-next-line global-require
      const { cachedTemplates } = require("../FlowServices/FlowEngine");
      const list = await cachedTemplates(ticket.whatsapp);
      templates = list
        .filter((t: any) => String(t.status || "").toUpperCase() === "APPROVED")
        .slice(0, 40)
        .map((t: any) => {
          const body =
            (t.components || []).find((c: any) => c.type === "BODY")?.text ||
            "";
          const nParams = (body.match(/\{\{\d+\}\}/g) || []).length;
          return `• ${t.name} (${t.language}, ${nParams} parâmetro(s)): ${body.slice(0, 120)}`;
        })
        .join("\n");
    } catch (e) {
      templates = "";
    }
  }

  const defs: Record<SystemToolKey, any> = {
    consultar_cliente: {
      description:
        "Mostra tudo do cliente desta conversa: dados do contato, etiquetas, vendedor dono da carteira, negócios do funil (abertos e fechados), compras/O.S./cotas vindas dos sistemas (Bravos etc.) e tarefas abertas. Use no começo quando precisar de contexto e ANTES de criar ou mexer em negócio, para não duplicar.",
      input_schema: obj({})
    },
    negocio_salvar: {
      description: `Cria ou atualiza o negócio do cliente no funil (CRM). Sem negocio_id: se o cliente já tem negócio aberto no mesmo funil, ele é atualizado (não duplica); senão, cria. Informe o que souber (título com o veículo de interesse, valor, observações). Funis e etapas disponíveis:\n${funis || "(nenhum)"}${approvalNote("negocio_salvar")}`,
      input_schema: obj({
        negocio_id: n("Número do negócio para atualizar (opcional)."),
        funil: s("Nome do funil (opcional; padrão: o primeiro)."),
        etapa: s(
          "Nome da etapa (opcional; não use etapas de ganho/perda aqui)."
        ),
        titulo: s("Ex.: 'T-Cross Highline 0km — Ana'."),
        valor: n("Valor estimado em reais (opcional)."),
        observacoes: s("Resumo útil para o vendedor (opcional).")
      })
    },
    negocio_mover_etapa: {
      description: `Move o negócio do cliente para outra etapa do mesmo funil (ex.: quando agendou visita, recebeu proposta). Para ganho ou perda use negocio_ganho / negocio_perdido.${approvalNote("negocio_mover_etapa")}`,
      input_schema: obj(
        {
          negocio_id: n(
            "Número do negócio (opcional; padrão: o aberto mais recente)."
          ),
          etapa: s("Nome da etapa de destino.")
        },
        ["etapa"]
      )
    },
    negocio_ganho: {
      description: `Marca o negócio como GANHO (venda fechada). Só use quando a compra estiver confirmada.${approvalNote("negocio_ganho")}`,
      input_schema: obj({
        negocio_id: n("Número do negócio (opcional)."),
        observacao: s("Detalhe da venda (opcional).")
      })
    },
    negocio_perdido: {
      description: `Marca o negócio como PERDIDO. Use só quando o cliente desistir claramente. Motivo obrigatório (use um dos motivos do funil quando houver).${approvalNote("negocio_perdido")}`,
      input_schema: obj(
        {
          negocio_id: n("Número do negócio (opcional)."),
          motivo: s("Motivo da perda, ex.: 'comprou em outra loja'.")
        },
        ["motivo"]
      )
    },
    contato_atualizar: {
      description: `Atualiza os dados do cliente quando ele informar: nome completo, e-mail, CPF/CNPJ e outros campos (cidade, carro atual...). Não invente dados.${approvalNote("contato_atualizar")}`,
      input_schema: obj({
        nome: s("Nome completo (opcional)."),
        email: s("E-mail (opcional)."),
        documento: s("CPF ou CNPJ, só números (opcional)."),
        campos: {
          type: "array",
          description: "Outros campos (opcional).",
          items: obj(
            { nome: s("Nome do campo, ex.: 'Cidade'."), valor: s("Valor.") },
            ["nome", "valor"]
          )
        }
      })
    },
    etiquetas_alterar: {
      description: `Coloca ou tira etiquetas do cliente. Só etiquetas que já existem: ${tags.map(t => t.name).join(", ") || "(nenhuma cadastrada)"}.${approvalNote("etiquetas_alterar")}`,
      input_schema: obj({
        adicionar: arr("Etiquetas para colocar."),
        remover: arr("Etiquetas para tirar.")
      })
    },
    nota_registrar: {
      description: `Registra uma nota no histórico do negócio (ou do atendimento, se não houver negócio). Use para deixar combinado o que o vendedor precisa saber.${approvalNote("nota_registrar")}`,
      input_schema: obj(
        { texto: s("A nota."), negocio_id: n("Número do negócio (opcional).") },
        ["texto"]
      )
    },
    tarefa_criar: {
      description: `Cria uma tarefa de retorno com data e hora para um vendedor (ex.: ligar amanhã às 10h, enviar proposta na sexta). Agora: ${nowBrasilia()}. Sem responsável, vai para o dono da carteira ou quem atende a conversa. Vendedores: ${sellers || "(cadastre usuários)"}.${approvalNote("tarefa_criar")}`,
      input_schema: obj(
        {
          titulo: s(
            "O que fazer, ex.: 'Ligar para Ana sobre a proposta do T-Cross'."
          ),
          quando: s(
            "Data e hora no formato AAAA-MM-DD HH:mm (horário de Brasília)."
          ),
          responsavel: s("Nome do vendedor (opcional)."),
          para_ia: {
            type: "boolean",
            description:
              "true quando VOCÊ (a IA) mesma vai fazer o retorno no horário pelo WhatsApp (ex.: cliente pediu para chamar amanhã). Se o follow-up da IA estiver desligado, a tarefa vai para o vendedor."
          },
          descricao: s("Detalhes (opcional)."),
          negocio_id: n("Número do negócio (opcional).")
        },
        ["titulo", "quando"]
      )
    },
    fluxo_iniciar: {
      description: `Coloca o cliente em um fluxo de automação. Fluxos disponíveis: ${manualFlows.map(f => `"${f.name}"${f.description ? ` (${f.description.slice(0, 80)})` : ""}`).join(", ") || "(nenhum fluxo manual ativo)"}.${approvalNote("fluxo_iniciar")}`,
      input_schema: obj({ fluxo: s("Nome do fluxo.") }, ["fluxo"])
    },
    template_enviar: {
      description: `Envia um template aprovado da Meta para o cliente (necessário quando o cliente não fala há mais de 24h no número oficial). Templates:\n${templates || "(nenhum template disponível nesta conexão)"}${approvalNote("template_enviar")}`,
      input_schema: obj(
        {
          template: s("Nome do template."),
          idioma: s("Idioma, ex.: pt_BR (opcional)."),
          parametros: arr("Valores dos parâmetros {{1}}, {{2}}... na ordem.")
        },
        ["template"]
      )
    },
    carteira_definir_dono: {
      description: `Define o vendedor dono do cliente na carteira (quem atende ele daqui pra frente). Vendedores: ${sellers || "(cadastre usuários)"}.${approvalNote("carteira_definir_dono")}`,
      input_schema: obj({ vendedor: s("Nome do vendedor.") }, ["vendedor"])
    },
    agenda_consultar: {
      description: `Mostra os horários LIVRES para agendar. Sempre consulte antes de propor horários ao cliente. Agora: ${nowBrasilia()}. Tipos: ${agendaTypes || "(nenhum ativo)"}.${agendaCars ? ` Carros de test-drive: ${agendaCars}.` : ""}`,
      input_schema: obj(
        {
          tipo: s("Tipo: test-drive, visita, avaliação de usado ou revisão/oficina."),
          data: s("Dia AAAA-MM-DD (opcional; sem data mostra os próximos dias livres)."),
          carro: s("Carro de test-drive (opcional).")
        },
        ["tipo"]
      )
    },
    agendamento_marcar: {
      description: `Marca o agendamento do cliente desta conversa num horário livre (consulte agenda_consultar antes). Só diga ao cliente que está marcado depois do sucesso desta ação.${agendaMine ? ` Agendamentos do cliente: ${agendaMine}.` : ""}${approvalNote("agendamento_marcar")}`,
      input_schema: obj(
        {
          tipo: s("Tipo do agendamento."),
          inicio: s("Data e hora AAAA-MM-DD HH:mm (horário de Brasília), exatamente um horário livre."),
          carro: s("Carro de test-drive (para test-drive)."),
          veiculo: s("Veículo do cliente (avaliação/oficina: modelo, ano, placa) ou interesse (opcional)."),
          observacoes: s("Observações para a equipe (opcional).")
        },
        ["tipo", "inicio"]
      )
    },
    agendamento_remarcar: {
      description: `Remarca um agendamento do cliente para outro horário livre.${agendaMine ? ` Agendamentos do cliente: ${agendaMine}.` : " O cliente não tem agendamentos ativos."}${approvalNote("agendamento_remarcar")}`,
      input_schema: obj(
        {
          agendamento_id: n("Número do agendamento (opcional; padrão: o próximo)."),
          novo_inicio: s("Novo horário AAAA-MM-DD HH:mm (Brasília).")
        },
        ["novo_inicio"]
      )
    },
    agendamento_cancelar: {
      description: `Cancela um agendamento do cliente (só quando ele pedir).${agendaMine ? ` Agendamentos do cliente: ${agendaMine}.` : " O cliente não tem agendamentos ativos."}${approvalNote("agendamento_cancelar")}`,
      input_schema: obj({
        agendamento_id: n("Número do agendamento (opcional; padrão: o próximo)."),
        motivo: s("Motivo (opcional).")
      })
    }
  };

  return SYSTEM_TOOL_KEYS.filter(on).map(k => ({ name: k, ...defs[k] }));
}

/** Linhas extras do prompt quando o agente tem ações no sistema. */
export function systemToolsPrompt(agent: AIAgent): string {
  if (!hasSystemTools(agent)) return "";
  return [
    "• Você também trabalha no CRM: registre o que descobrir (negócio, etapa, dados do cliente, notas, tarefas). Antes de criar ou mexer em negócio, use consultar_cliente.",
    "• Ações que precisam de aprovação ficam pendentes: diga ao cliente que vai confirmar e nunca afirme que já foi feito.",
    AGENDA_TOOLS.some(k => modeOf(agent, k) !== "off")
      ? "• Agendamentos (test-drive, visita, avaliação, oficina): consulte agenda_consultar e ofereça 2 ou 3 horários livres; marque com agendamento_marcar e só confirme ao cliente depois que der certo. Se o cliente pedir para remarcar ou cancelar, use as ações de agendamento."
      : "",
    "• Não comente com o cliente sobre ferramentas, sistema ou CRM; só converse normalmente."
  ]
    .filter(Boolean)
    .join("\n");
}

/* ------------------------------------------------------------------ */
/* Execução                                                            */
/* ------------------------------------------------------------------ */

async function doConsult(ctx: SystemToolContext): Promise<SystemToolResult> {
  const contact = await Contact.findOne({
    where: { id: ctx.contactId, companyId: ctx.companyId },
    include: ["tags", "extraInfo"]
  });
  if (!contact) return fail("Cliente não encontrado.");
  const [owner, deals, records, tasks] = await Promise.all([
    getOwner(contact),
    CrmDeal.findAll({
      where: { companyId: ctx.companyId, contactId: contact.id },
      include: [
        { model: CrmPipeline, attributes: ["name"] },
        { model: CrmStage, attributes: ["name"] }
      ],
      order: [["updatedAt", "DESC"]],
      limit: 10
    }),
    ExternalRecord.findAll({
      where: { companyId: ctx.companyId, contactId: contact.id },
      order: [["occurredAt", "DESC NULLS LAST"]],
      limit: 10
    }),
    CrmTask.findAll({
      where: {
        companyId: ctx.companyId,
        contactId: contact.id,
        status: "open"
      },
      include: [{ model: User, as: "assignee", attributes: ["name"] }],
      order: [["dueAt", "ASC"]],
      limit: 5
    })
  ]);
  const lines: string[] = [];
  lines.push(
    `CLIENTE: ${contact.name} | WhatsApp ${prettyPhone(contact.number)}${contact.email ? ` | ${contact.email}` : ""}`
  );
  const extra = ((contact as any).extraInfo || []).map(
    (f: any) => `${f.name}: ${f.value}`
  );
  if (extra.length) lines.push(`Campos: ${extra.join("; ")}`);
  const tagNames = ((contact as any).tags || []).map((t: any) => t.name);
  lines.push(`Etiquetas: ${tagNames.join(", ") || "nenhuma"}`);
  lines.push(`Dono da carteira: ${owner ? owner.name : "ninguém"}`);
  lines.push("NEGÓCIOS:");
  if (!deals.length) lines.push("• nenhum");
  deals.forEach(d =>
    lines.push(
      `• #${d.id} ${d.title} | ${(d as any).pipeline?.name || ""} > ${(d as any).stage?.name || ""} | ${d.status === "open" ? "aberto" : d.status === "won" ? "GANHO" : "PERDIDO"}${money(d.value) ? ` | ${money(d.value)}` : ""}`
    )
  );
  lines.push("SISTEMAS (compras, O.S., cotas):");
  if (!records.length) lines.push("• nada registrado");
  records.forEach(r =>
    lines.push(
      `• ${r.kind} ${r.title || r.externalId}${r.status ? ` | ${r.status}` : ""}${r.occurredAt ? ` | ${fmtDate(r.occurredAt).slice(0, 10)}` : ""}${money(r.amount) ? ` | ${money(r.amount)}` : ""}`
    )
  );
  lines.push("TAREFAS ABERTAS:");
  if (!tasks.length) lines.push("• nenhuma");
  tasks.forEach(t =>
    lines.push(
      `• ${fmtDate(t.dueAt)} ${t.title} (${(t as any).assignee?.name || "sem responsável"})`
    )
  );
  try {
    const appts = await AS().upcomingForContact(ctx.companyId, contact.id);
    lines.push("AGENDAMENTOS:");
    if (!appts.length) lines.push("• nenhum");
    appts.forEach((a: any) =>
      lines.push(`• #${a.id} ${AS().describe(a)} | ${a.status === "confirmed" ? "confirmado" : "marcado"}`)
    );
  } catch (e) {
    // best-effort
  }
  return ok(lines.join("\n"));
}

async function stageIn(pipelineId: number, companyId: number) {
  return CrmStage.findAll({
    where: { pipelineId, companyId },
    order: [["position", "ASC"]]
  });
}

const GOES_BACK =
  "O negócio já está numa etapa mais adiantada; não volte de etapa.";
const goesBack = (stages: CrmStage[], currentId: number, target: CrmStage) => {
  const current = stages.find(st => st.id === currentId);
  return !!current && target.position < current.position;
};

async function doDealSave(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const contact = await loadContact(ctx);
  // eslint-disable-next-line global-require
  const Deals = require("../CrmServices/DealService");
  let deal: CrmDeal | null = null;
  if (input.negocio_id) deal = await resolveDeal(ctx, input.negocio_id);
  if (ctx.observer && deal && deal.status !== "open")
    return fail(`O negócio #${deal.id} já está fechado; não altere.`);

  const pipelines = await pipelinesWithStages(ctx.companyId);
  if (!pipelines.length) return fail("Nenhum funil cadastrado.");
  const pipeline = input.funil
    ? findByName(pipelines, input.funil, p => p.name)
    : deal
      ? pipelines.find(p => p.id === deal.pipelineId)
      : pipelines[0];
  if (!pipeline)
    return fail(
      `Funil "${input.funil}" não existe. Funis: ${pipelines.map(p => p.name).join(", ")}.`
    );

  if (!deal) {
    deal = await CrmDeal.findOne({
      where: {
        companyId: ctx.companyId,
        contactId: contact.id,
        pipelineId: pipeline.id,
        status: "open"
      },
      order: [["updatedAt", "DESC"]]
    });
  }
  const stages = (pipeline.stages || []).sort(
    (a, b) => a.position - b.position
  );
  let stage: CrmStage | null = null;
  if (input.etapa) {
    stage = findByName(stages, input.etapa, st => st.name);
    if (!stage)
      return fail(
        `Etapa "${input.etapa}" não existe no funil ${pipeline.name}. Etapas: ${stages.map(st => st.name).join(", ")}.`
      );
    if (stage.kind === "won" || stage.kind === "lost")
      return fail("Para ganho ou perda use negocio_ganho / negocio_perdido.");
    if (ctx.observer && deal && goesBack(stages, deal.stageId, stage))
      return fail(GOES_BACK);
  }
  const notes = input.observacoes
    ? `${by(ctx)}: ${str(input.observacoes, 2000)}`
    : undefined;

  if (deal) {
    const patch: any = {};
    if (input.titulo && !(ctx.observer && deal.title))
      patch.title = str(input.titulo, 160);
    if (input.valor !== undefined && input.valor !== null && input.valor !== "")
      patch.value = input.valor;
    if (notes) patch.notes = deal.notes ? `${deal.notes}\n${notes}` : notes;
    if (Object.keys(patch).length)
      await Deals.updateDeal(ctx.companyId, 0, deal.id, patch);
    if (stage && stage.id !== deal.stageId) {
      await Deals.moveDeal(ctx.companyId, 0, deal.id, {
        stageId: stage.id,
        index: 0
      });
    }
    return ok(
      `Negócio #${deal.id} atualizado${stage ? ` (etapa: ${stage.name})` : ""}.`
    );
  }

  const owner = await getOwner(contact);
  const firstOpen = stages.find(st => st.kind !== "won" && st.kind !== "lost");
  const created = await Deals.createDeal(ctx.companyId, 0, {
    pipelineId: pipeline.id,
    stageId: (stage || firstOpen)?.id,
    contactId: contact.id,
    ticketId: ctx.ticketId || null,
    userId: owner?.id || null,
    title: str(input.titulo, 160) || contact.name,
    value: input.valor,
    source: "ia",
    notes
  });
  return ok(
    `Negócio #${created.id} criado no funil ${pipeline.name} (etapa: ${(stage || firstOpen)?.name}).`
  );
}

async function moveToKind(
  ctx: SystemToolContext,
  dealId: any,
  kind: "won" | "lost" | null,
  stageName: string | null,
  lostReason: string | null,
  note: string | null
): Promise<SystemToolResult> {
  const deal = await resolveDeal(ctx, dealId);
  if (!deal) return fail("O cliente não tem negócio aberto.");
  if (ctx.observer && deal.status !== "open")
    return fail(`O negócio #${deal.id} já está fechado; não altere.`);
  const stages = await stageIn(deal.pipelineId, ctx.companyId);
  let target: CrmStage | null;
  if (kind) {
    target = stages.find(st => st.kind === kind) || null;
    if (!target)
      return fail(
        `O funil deste negócio não tem etapa de ${kind === "won" ? "ganho" : "perda"}.`
      );
  } else {
    target = findByName(stages, stageName || "", st => st.name);
    if (!target)
      return fail(
        `Etapa "${stageName}" não existe. Etapas: ${stages.map(st => st.name).join(", ")}.`
      );
    if (target.kind === "won" || target.kind === "lost")
      return fail("Para ganho ou perda use negocio_ganho / negocio_perdido.");
    if (ctx.observer && goesBack(stages, deal.stageId, target))
      return fail(GOES_BACK);
  }
  // eslint-disable-next-line global-require
  const Deals = require("../CrmServices/DealService");
  await Deals.moveDeal(ctx.companyId, 0, deal.id, {
    stageId: target.id,
    index: 0,
    lostReason
  });
  if (note)
    await Deals.addNote(ctx.companyId, 0, deal.id, `${by(ctx)}: ${note}`);
  return ok(`Negócio #${deal.id} movido para "${target.name}".`);
}

async function doLost(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const motivo = str(input.motivo, 200);
  if (!motivo) return fail("Informe o motivo da perda.");
  const deal = await resolveDeal(ctx, input.negocio_id);
  if (!deal) return fail("O cliente não tem negócio aberto.");
  const pipeline = await CrmPipeline.findOne({
    where: { id: deal.pipelineId, companyId: ctx.companyId }
  });
  const reasons: string[] = pipeline?.lostReasons || [];
  const matched = reasons.length ? findByName(reasons, motivo, r => r) : null;
  const reason = matched || motivo;
  return moveToKind(
    ctx,
    deal.id,
    "lost",
    null,
    reason,
    matched && !same(matched, motivo) ? motivo : null
  );
}

async function doContactUpdate(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const contact = await loadContact(ctx);
  const done: string[] = [];
  const patch: any = {};
  if (input.nome) {
    patch.name = str(input.nome, 120);
    done.push("nome");
  }
  if (input.email) {
    const email = str(input.email, 120).toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      return fail("E-mail inválido.");
    patch.email = email;
    done.push("e-mail");
  }
  if (Object.keys(patch).length) await contact.update(patch);
  if (input.documento) {
    // eslint-disable-next-line global-require
    const {
      setContactDocument
    } = require("../IntegrationServices/RecordService");
    await setContactDocument(ctx.companyId, contact.id, input.documento);
    done.push("documento");
  }
  const campos = Array.isArray(input.campos) ? input.campos.slice(0, 10) : [];
  for (const c of campos) {
    const name = str(c?.nome, 60);
    const value = str(c?.valor, 300);
    if (!name || !value) continue;
    // eslint-disable-next-line no-await-in-loop
    const existing = await ContactCustomField.findOne({
      where: { contactId: contact.id, name }
    });
    // eslint-disable-next-line no-await-in-loop
    if (existing) await existing.update({ value });
    // eslint-disable-next-line no-await-in-loop
    else
      await ContactCustomField.create({
        contactId: contact.id,
        name,
        value
      } as any);
    done.push(name);
  }
  if (!done.length) return fail("Nada para atualizar.");
  return ok(`Contato atualizado: ${done.join(", ")}.`);
}

async function doTags(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const contact = await loadContact(ctx);
  const tags = await Tag.findAll({ where: { companyId: ctx.companyId } });
  const add: string[] = Array.isArray(input.adicionar) ? input.adicionar : [];
  const del: string[] = Array.isArray(input.remover) ? input.remover : [];
  const missing: string[] = [];
  const added: string[] = [];
  const removed: string[] = [];
  for (const name of add) {
    const tag = findByName(tags, name, t => t.name);
    if (!tag) {
      missing.push(name);
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    await ContactTag.findOrCreate({
      where: { contactId: contact.id, tagId: tag.id },
      defaults: { contactId: contact.id, tagId: tag.id } as any
    });
    added.push(tag.name);
  }
  for (const name of del) {
    const tag = findByName(tags, name, t => t.name);
    if (!tag) continue;
    // eslint-disable-next-line no-await-in-loop
    await ContactTag.destroy({
      where: { contactId: contact.id, tagId: tag.id }
    });
    removed.push(tag.name);
  }
  try {
    await contact.reload({ include: ["tags"] });
    emitContact(ctx.companyId, { action: "update", contact }, contact);
  } catch (e) {
    // tempo real é best-effort
  }
  const parts = [];
  if (added.length) parts.push(`colocadas: ${added.join(", ")}`);
  if (removed.length) parts.push(`retiradas: ${removed.join(", ")}`);
  if (missing.length)
    parts.push(`não existem (não criei): ${missing.join(", ")}`);
  return {
    content: `Etiquetas — ${parts.join("; ") || "nada mudou"}.`,
    isError: !added.length && !removed.length
  };
}

async function doNote(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const texto = str(input.texto, 4000);
  if (!texto) return fail("Nota vazia.");
  const deal = await resolveDeal(ctx, input.negocio_id);
  if (deal) {
    // eslint-disable-next-line global-require
    const { addNote } = require("../CrmServices/DealService");
    await addNote(ctx.companyId, 0, deal.id, `${by(ctx)}: ${texto}`);
    return ok(`Nota registrada no negócio #${deal.id}.`);
  }
  if (!ctx.ticketId) return fail("Sem negócio nem atendimento para anotar.");
  await TicketNote.create({
    note: `${by(ctx)}: ${texto}`,
    contactId: ctx.contactId,
    ticketId: ctx.ticketId,
    userId: null
  } as any);
  return ok("Nota registrada no atendimento.");
}

async function doTask(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const contact = await loadContact(ctx);
  const titulo = str(input.titulo, 160);
  if (!titulo) return fail("Informe o título da tarefa.");
  const dueAt = parseDue(input.quando);
  if (!dueAt)
    return fail("Data inválida: use AAAA-MM-DD HH:mm (horário de Brasília).");
  let assignee: User | null = null;
  if (input.responsavel) {
    const users = await companyUsers(ctx.companyId);
    assignee = findUser(users, input.responsavel);
  }
  if (!assignee && ctx.defaultAssigneeId)
    assignee = await User.findOne({
      where: { id: ctx.defaultAssigneeId, companyId: ctx.companyId }
    });
  if (!assignee) assignee = await getOwner(contact);
  if (!assignee && ctx.ticketId) {
    const t = await Ticket.findByPk(ctx.ticketId, { attributes: ["userId"] });
    if (t?.userId) assignee = await User.findByPk(t.userId);
  }
  const deal = input.negocio_id
    ? await resolveDeal(ctx, input.negocio_id)
    : await resolveDeal(ctx, null);
  // eslint-disable-next-line global-require
  const { createTask } = require("../CrmServices/TaskService");
  // Tarefa para a própria IA (follow-up, 18/12/2026): só se a regra
  // "Tarefas da IA" estiver ligada; senão segue para o vendedor.
  const paraIa = input.para_ia === true || input.para_ia === "true";
  if (paraIa && ctx.agentId) {
    // eslint-disable-next-line global-require
    const { agentTasksEnabled } = require("../FollowUpServices/FollowUpService");
    if (await agentTasksEnabled(ctx.companyId)) {
      const task = await createTask(ctx.companyId, null, {
        title: titulo,
        description: str(input.descricao, 2000) || null,
        dueAt,
        contactId: contact.id,
        dealId: deal?.id || null,
        ticketId: ctx.ticketId || null,
        createdByAgentId: ctx.agentId,
        assigneeAgentId: ctx.agentId
      });
      return ok(
        `Tarefa #${task.id} agendada para ${fmtDate(dueAt)}: você (a IA) fará o contato no horário.`
      );
    }
  }
  const task = await createTask(ctx.companyId, null, {
    title: titulo,
    description: str(input.descricao, 2000) || null,
    dueAt,
    assigneeId: assignee?.id || null,
    contactId: contact.id,
    dealId: deal?.id || null,
    ticketId: ctx.ticketId || null,
    createdByAgentId: ctx.agentId || null
  });
  return ok(
    `Tarefa #${task.id} criada para ${fmtDate(dueAt)} (${assignee ? assignee.name : "sem responsável"}).`
  );
}

/* ---------------------------- agenda (18/12/2026) --------------------------- */

const AS = () => require("../AppointmentServices/AppointmentService"); // eslint-disable-line global-require

async function doAgendaQuery(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const A = AS();
  const type = await A.resolveType(ctx.companyId, input.tipo);
  if (!type || !type.isActive) {
    const st = await A.settings(ctx.companyId);
    return fail(
      `Tipo "${str(input.tipo, 60)}" não disponível. Tipos ativos: ${st.types.filter((t: any) => t.isActive).map((t: any) => t.name).join(", ") || "nenhum"}.`
    );
  }
  let resourceId: number | null = null;
  if (input.carro && type.key === "test_drive") {
    const st = await A.settings(ctx.companyId);
    const car = findByName(st.cars.filter((c: any) => c.isActive), input.carro, (c: any) => c.name) as any;
    if (!car)
      return fail(
        `Carro "${str(input.carro, 60)}" não encontrado. Carros de test-drive: ${st.cars.filter((c: any) => c.isActive).map((c: any) => c.name).join(", ") || "nenhum"}.`
      );
    resourceId = car.id;
  }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(input.data || "")) ? String(input.data) : null;
  const days = date
    ? [{ date, slots: await A.availability(type, date, { resourceId }) }]
    : await A.nextAvailableDays(type, null, { resourceId, days: 3 });
  if (!days.length || !days.some((d: any) => d.slots.length))
    return ok(`Sem horários livres de ${type.name}${date ? ` em ${date}` : " nos próximos dias"}.`);
  const st = type.key === "test_drive" ? await A.settings(ctx.companyId) : null;
  const carName = (id: number) => st?.cars.find((c: any) => c.id === id)?.name;
  const lines = days.map((d: any) => {
    const times = d.slots.slice(0, 12).map((s: any) => {
      const cars = type.key === "test_drive" && !resourceId ? ` [${(s.carIds || []).map(carName).filter(Boolean).join("/")}]` : "";
      const cts = type.key === "service" ? ` [${(s.consultants || []).map((c: any) => c.name).join("/")}]` : "";
      return `${A.localTime(s.start)}${cars}${cts}`;
    });
    return `• ${A.fmtWhen(d.slots[0].start).split(" às ")[0]} (${d.date}): ${times.join(", ")}${d.slots.length > 12 ? " …" : ""}`;
  });
  return ok(`Horários livres de ${type.name} (${type.durationMinutes} min):\n${lines.join("\n")}`);
}

async function doAgendaBook(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const contact = await loadContact(ctx);
  const out = await AS().book(ctx.companyId, {
    type: input.tipo,
    contactId: contact.id,
    start: input.inicio,
    carName: input.carro ? str(input.carro, 80) : null,
    vehicle: str(input.veiculo, 200) || null,
    notes: str(input.observacoes, 1000) || null,
    ticketId: ctx.ticketId || null,
    createdByAgentId: ctx.agentId || null
  });
  const when = AS().fmtWhen(new Date(out.startAt));
  return ok(
    `Agendado (#${out.id}): ${out.type?.name}${out.car ? ` com o ${out.car.name}` : ""} ${when}${out.consultant ? ` (consultor ${out.consultant.name})` : ""}. Confirme ao cliente; ele recebe lembrete na véspera e 2h antes.`
  );
}

async function pickAppointment(ctx: SystemToolContext, id: any) {
  const contact = await loadContact(ctx);
  const list = await AS().upcomingForContact(ctx.companyId, contact.id);
  if (!list.length) return null;
  if (id) return list.find((a: any) => a.id === Number(id)) || null;
  return list[0];
}

async function doAgendaMove(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const a = await pickAppointment(ctx, input.agendamento_id);
  if (!a) return fail("O cliente não tem agendamento ativo para remarcar.");
  const out = await AS().reschedule(ctx.companyId, a.id, { start: input.novo_inicio }, { agentId: ctx.agentId });
  return ok(`Remarcado (#${out.id}): ${out.type?.name} ${AS().fmtWhen(new Date(out.startAt))}. Confirme ao cliente.`);
}

async function doAgendaCancel(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const a = await pickAppointment(ctx, input.agendamento_id);
  if (!a) return fail("O cliente não tem agendamento ativo para cancelar.");
  await AS().cancel(ctx.companyId, a.id, str(input.motivo, 300) || "cliente pediu", { agentId: ctx.agentId });
  return ok(`Cancelado: ${AS().describe(a)}. Avise o cliente e ofereça remarcar.`);
}

async function doFlow(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  await loadContact(ctx);
  const flows = await Flow.findAll({
    where: { companyId: ctx.companyId, isActive: true, triggerType: "manual" },
    attributes: ["id", "name"]
  });
  const flow = findByName(flows, input.fluxo, f => f.name);
  if (!flow)
    return fail(
      `Fluxo "${input.fluxo}" não encontrado. Disponíveis: ${flows.map(f => f.name).join(", ") || "nenhum"}.`
    );
  // eslint-disable-next-line global-require
  const { startManual } = require("../FlowServices/FlowService");
  const res = await startManual(
    ctx.companyId,
    null,
    flow.id,
    ctx.contactId,
    ctx.ticketId || null
  );
  return res.runId
    ? ok(`Cliente colocado no fluxo "${flow.name}".`)
    : fail(`Fluxo não iniciado: ${res.skipped}.`);
}

async function doTemplate(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const contact = await loadContact(ctx);
  const ticket = ctx.ticketId
    ? await Ticket.findByPk(ctx.ticketId, {
        include: [{ model: Whatsapp, as: "whatsapp" }]
      })
    : null;
  const conn = ticket?.whatsapp;
  if (!conn || conn.channel !== "whatsapp_oficial")
    return fail(
      "Template só pelo número oficial; esta conversa não é do oficial."
    );
  const params = (Array.isArray(input.parametros) ? input.parametros : []).map(
    (p: any) => str(p, 300) || "-"
  );
  // eslint-disable-next-line global-require
  const { deliverTemplate } = require("../FlowServices/FlowEngine");
  await deliverTemplate(
    ctx.companyId,
    contact,
    conn,
    str(input.template, 100),
    str(input.idioma, 10) || "pt_BR",
    params,
    `agent-${ctx.agentId || 0}`
  );
  return ok(`Template "${input.template}" enviado.`);
}

async function doOwner(
  ctx: SystemToolContext,
  input: any
): Promise<SystemToolResult> {
  const contact = await loadContact(ctx);
  const users = await companyUsers(ctx.companyId);
  const user = findUser(users, input.vendedor);
  const res = await setOwner(contact, user.id);
  return ok(
    res.changed
      ? `${user.name} agora é o dono do cliente na carteira.`
      : `${user.name} já era o dono.`
  );
}

/** Executa de fato (automático ou depois de aprovado). */
export async function executeSystemAction(
  tool: string,
  input: any,
  ctx: SystemToolContext
): Promise<SystemToolResult> {
  const i = input && typeof input === "object" ? input : {};
  try {
    switch (tool) {
      case "consultar_cliente":
        return await doConsult(ctx);
      case "negocio_salvar":
        return await doDealSave(ctx, i);
      case "negocio_mover_etapa":
        return await moveToKind(
          ctx,
          i.negocio_id,
          null,
          str(i.etapa, 80),
          null,
          null
        );
      case "negocio_ganho":
        return await moveToKind(
          ctx,
          i.negocio_id,
          "won",
          null,
          null,
          str(i.observacao, 1000) || null
        );
      case "negocio_perdido":
        return await doLost(ctx, i);
      case "contato_atualizar":
        return await doContactUpdate(ctx, i);
      case "etiquetas_alterar":
        return await doTags(ctx, i);
      case "nota_registrar":
        return await doNote(ctx, i);
      case "tarefa_criar":
        return await doTask(ctx, i);
      case "fluxo_iniciar":
        return await doFlow(ctx, i);
      case "template_enviar":
        return await doTemplate(ctx, i);
      case "carteira_definir_dono":
        return await doOwner(ctx, i);
      case "agenda_consultar":
        return await doAgendaQuery(ctx, i);
      case "agendamento_marcar":
        return await doAgendaBook(ctx, i);
      case "agendamento_remarcar":
        return await doAgendaMove(ctx, i);
      case "agendamento_cancelar":
        return await doAgendaCancel(ctx, i);
      default:
        return fail(`Ferramenta ${tool} desconhecida.`);
    }
  } catch (err: any) {
    const msg =
      err instanceof AppError ? err.message : err?.message || String(err);
    logger.warn(`[Agente IA] ação ${tool} falhou: ${msg}`);
    return fail(`Não foi possível: ${msg}`);
  }
}

/* ------------------------------------------------------------------ */
/* Aprovações                                                          */
/* ------------------------------------------------------------------ */

const LABELS: Record<string, string> = {
  negocio_salvar: "Salvar negócio",
  negocio_mover_etapa: "Mover negócio de etapa",
  negocio_ganho: "Marcar negócio como GANHO",
  negocio_perdido: "Marcar negócio como PERDIDO",
  contato_atualizar: "Atualizar contato",
  etiquetas_alterar: "Alterar etiquetas",
  nota_registrar: "Registrar nota",
  tarefa_criar: "Criar tarefa",
  fluxo_iniciar: "Iniciar fluxo",
  template_enviar: "Enviar template",
  carteira_definir_dono: "Mudar dono da carteira",
  agenda_consultar: "Consultar agenda",
  agendamento_marcar: "Marcar agendamento",
  agendamento_remarcar: "Remarcar agendamento",
  agendamento_cancelar: "Cancelar agendamento"
};

export function describeAction(tool: string, input: any): string {
  const i = input || {};
  const extra: string[] = [];
  if (i.negocio_id) extra.push(`negócio #${i.negocio_id}`);
  if (i.etapa) extra.push(`etapa "${i.etapa}"`);
  if (i.motivo) extra.push(`motivo: ${i.motivo}`);
  if (i.titulo) extra.push(`"${i.titulo}"`);
  if (i.quando) extra.push(`em ${i.quando}`);
  if (i.fluxo) extra.push(`fluxo "${i.fluxo}"`);
  if (i.template)
    extra.push(
      `template "${i.template}"${(i.parametros || []).length ? ` (${i.parametros.join(" | ")})` : ""}`
    );
  if (i.vendedor) extra.push(`para ${i.vendedor}`);
  if (i.tipo) extra.push(String(i.tipo));
  if (i.inicio) extra.push(`em ${i.inicio}`);
  if (i.novo_inicio) extra.push(`para ${i.novo_inicio}`);
  if (i.agendamento_id) extra.push(`agendamento #${i.agendamento_id}`);
  if (i.carro) extra.push(`carro ${i.carro}`);
  if (i.texto) extra.push(`"${str(i.texto, 120)}"`);
  if (i.adicionar?.length) extra.push(`+ ${i.adicionar.join(", ")}`);
  if (i.remover?.length) extra.push(`- ${i.remover.join(", ")}`);
  if (i.valor) extra.push(`valor ${money(i.valor) || i.valor}`);
  if (i.observacoes) extra.push(`obs.: "${str(i.observacoes, 120)}"`);
  if (Array.isArray(i.campos) && i.campos.length)
    extra.push(i.campos.map((c: any) => `${c?.nome}: ${c?.valor}`).join(", "));
  if (i.nome) extra.push(`nome ${i.nome}`);
  if (i.email) extra.push(`e-mail ${i.email}`);
  return `${LABELS[tool] || tool}${extra.length ? ` — ${extra.join(", ")}` : ""}`.slice(
    0,
    500
  );
}

async function pickApprover(ctx: SystemToolContext): Promise<User | null> {
  const contact = ctx.contactId ? await Contact.findByPk(ctx.contactId) : null;
  const owner = await getOwner(contact);
  if (owner) return owner;
  if (ctx.ticketId) {
    const t = await Ticket.findByPk(ctx.ticketId, { attributes: ["userId"] });
    if (t?.userId) {
      const u = await User.findByPk(t.userId);
      if (u) return u;
    }
  }
  return User.findOne({
    where: { companyId: ctx.companyId, profile: "admin" },
    order: [["id", "ASC"]]
  });
}

const emitApproval = (companyId: number, approval: AgentApproval) => {
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit(`company-${companyId}-agentApproval`, {
        // só avisa: cada um busca o que pode ver
        action: "update",
        id: approval?.id
      });
  } catch (e) {
    // best-effort
  }
};

export async function requestApproval(
  tool: string,
  input: any,
  ctx: SystemToolContext
): Promise<SystemToolResult> {
  const approver = await pickApprover(ctx);
  const summary = describeAction(tool, input);
  const approval = await AgentApproval.create({
    companyId: ctx.companyId,
    agentId: ctx.agentId,
    ticketId: ctx.ticketId,
    contactId: ctx.contactId,
    tool,
    input,
    summary,
    status: "pending",
    approverId: approver?.id || null
  } as any);
  emitApproval(ctx.companyId, approval);
  if (approver?.whatsappNumber) {
    const contact = ctx.contactId
      ? await Contact.findByPk(ctx.contactId)
      : null;
    const notice = await sendTeamNotice(
      ctx.companyId,
      "internal",
      approver.whatsappNumber,
      [
        `A IA pediu aprovação: ${summary}. Aprove ou recuse em Aprovações da IA.`,
        contact?.name || "-",
        prettyPhone(contact?.number)
      ]
    );
    if (!notice.ok)
      logger.warn(
        `[Agente IA] aviso de aprovação #${approval.id} não enviado: ${notice.error}`
      );
  }
  return ok(
    `Ação enviada para aprovação${approver ? ` de ${approver.name}` : ""} (pedido #${approval.id}). Diga ao cliente que você vai confirmar e siga a conversa; não afirme que já foi feito.`
  );
}

/** Chamado pelo agente: respeita o modo da ferramenta. */
export async function runSystemTool(
  agent: AIAgent,
  tool: string,
  input: any,
  ctx: SystemToolContext
): Promise<SystemToolResult> {
  const mode = modeOf(agent, tool);
  if (mode === "off") return fail("Esta ação está desligada para este agente.");
  // eslint-disable-next-line global-require
  const { aiEnabled } = require("../AIControlServices/AiControlService");
  if (!(await aiEnabled(ctx.companyId, "systemActions")))
    return fail("As ações da IA no sistema estão desligadas na Central da IA.");
  const full = { ...ctx, agentName: agent.name };
  if (mode === "approval") return requestApproval(tool, input, full);
  return executeSystemAction(tool, input, full);
}

/**
 * Decide: o responsável, o dono do cliente, o admin ou quem tem a permissão
 * "ai.approvals" sobre alguém da equipe dele (22/12/2026).
 */
const decider = async (user: User) => {
  const access = await getAccess(user.id);
  return (approval: AgentApproval, ownerId: number | null): boolean =>
    access.admin ||
    approval.approverId === user.id ||
    ownerId === user.id ||
    (can(access, "ai.approvals") &&
      isTeammate(access, ownerId || approval.approverId || 0));
};

export async function listApprovals(
  companyId: number,
  user: User,
  filters: { status?: string; ticketId?: number }
) {
  const canDecide = await decider(user);
  const where: any = { companyId };
  if (filters.status && filters.status !== "all") where.status = filters.status;
  if (filters.ticketId) where.ticketId = filters.ticketId;
  const rows = await AgentApproval.findAll({
    where,
    include: [
      { model: AIAgent, attributes: ["id", "name"] },
      { model: Contact, attributes: ["id", "name", "number", "walletUserId"] },
      { model: User, as: "approver", attributes: ["id", "name"] },
      { model: Ticket, attributes: ["id", "uuid"] }
    ],
    order: [["createdAt", "DESC"]],
    limit: 200
  });
  return rows
    .filter(r => canDecide(r, (r.contact as any)?.walletUserId || null))
    .map(r => ({
      id: r.id,
      tool: r.tool,
      summary: r.summary,
      status: r.status,
      result: r.result,
      createdAt: r.createdAt,
      decidedAt: r.decidedAt,
      ticketId: r.ticketId,
      ticketUuid: r.ticket?.uuid || null,
      agent: r.agent ? { id: r.agent.id, name: r.agent.name } : null,
      contact: r.contact
        ? { id: r.contact.id, name: r.contact.name, number: r.contact.number }
        : null,
      approver: r.approver
        ? { id: r.approver.id, name: r.approver.name }
        : null,
      canDecide: true
    }));
}

export async function decideApproval(
  companyId: number,
  user: User,
  id: number,
  approve: boolean
) {
  const approval = await AgentApproval.findOne({
    where: { id, companyId },
    include: [
      { model: Contact, attributes: ["id", "walletUserId"] },
      { model: AIAgent, attributes: ["id", "name"] }
    ]
  });
  if (!approval) throw new AppError("ERR_AGENT_APPROVAL_NOT_FOUND", 404);
  if (
    !(await decider(user))(
      approval,
      (approval.contact as any)?.walletUserId || null
    )
  )
    throw new AppError("ERR_AGENT_APPROVAL_FORBIDDEN", 403);
  // trava contra duplo clique: só muda se ainda estiver pendente
  const [count] = await AgentApproval.update(
    {
      status: approve ? "approved" : "rejected",
      decidedBy: user.id,
      decidedAt: new Date()
    } as any,
    { where: { id, companyId, status: "pending" } }
  );
  if (!count) throw new AppError("ERR_AGENT_APPROVAL_ALREADY_DECIDED", 409);
  let result = `Recusado por ${user.name}`;
  let status = "rejected";
  if (approve) {
    const res = await executeSystemAction(approval.tool, approval.input, {
      companyId,
      ticketId: approval.ticketId,
      contactId: approval.contactId,
      agentId: approval.agentId,
      agentName: approval.agent?.name
    });
    status = res.isError ? "failed" : "approved";
    result = `${res.isError ? "Falhou" : "Feito"}: ${res.content}`.slice(
      0,
      500
    );
  }
  await AgentApproval.update({ status, result } as any, { where: { id } });
  const fresh = await AgentApproval.findByPk(id);
  emitApproval(companyId, fresh);
  return { id, status, result };
}

export const pendingCount = async (companyId: number, user: User) =>
  (await listApprovals(companyId, user, { status: "pending" })).filter(
    a => a.canDecide
  ).length;
