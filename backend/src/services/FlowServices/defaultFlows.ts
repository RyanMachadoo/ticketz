import Flow, { FlowGraph, FlowNode, FlowEdge } from "../../models/Flow";
import AutomationJourney from "../../models/AutomationJourney";
import AutomationStep from "../../models/AutomationStep";
import { BLUEPRINT } from "../AutomationServices/automationBlueprint";
import { DEFAULT_SEND_WINDOW } from "./flowRuntime";
import { logger } from "../../utils/logger";
import CrmPipeline from "../../models/CrmPipeline";
import CrmStage from "../../models/CrmStage";
import { GetCompanySetting } from "../../helpers/CheckSettings";

/**
 * Migração das jornadas de pós-vendas/vendas/visita (motor antigo, que ainda
 * não estava em produção — confirmado pelo Ryan em 27/11/2026) para fluxos do
 * editor. Mesma lógica de antes:
 *  - PSI 24h após o evento, pergunta com botões "Ótimo" / "Pode melhorar";
 *  - "Ótimo" => CEM na hora + agradecimento 7 dias depois;
 *  - "Pode melhorar" => aviso ao responsável de qualidade (sem CEM);
 *  - SMD 20 dias e CSI 30 dias após o evento (em paralelo à pesquisa).
 * Os fluxos nascem INATIVOS e como rascunho: o Ryan revisa, vincula os
 * templates aprovados e publica/ativa. Templates já vinculados nas jornadas
 * antigas são aproveitados.
 */

const EVENT_BY_JOURNEY: Record<string, string> = {
  pos_vendas: "os_encerrada",
  vendas: "venda_entregue",
  visita: "visita_sem_fechar"
};

const QUALITY_TEXT = [
  "⚠️ *Qualidade — nota baixa na pesquisa*",
  "Cliente: {nome} ({numero})",
  'Resposta: "{resposta}"',
  "Ref (O.S./venda): {referencia}",
  "Loja: {loja}",
  "Modelo: {modelo}",
  "",
  "Entre em contato com o cliente: https://wa.me/{numero}"
].join("\n");

interface StepInfo {
  name: string;
  templateName: string;
  templateLanguage: string;
  templateParams: string[];
  offsetMinutes: number;
}

/** Converte "{nome}" das jornadas antigas: mesmo formato, nada a mudar. */
const toWait = (minutes: number): { amount: number; unit: string } => {
  if (minutes % 1440 === 0) return { amount: minutes / 1440, unit: "days" };
  if (minutes % 60 === 0) return { amount: minutes / 60, unit: "hours" };
  return { amount: minutes, unit: "minutes" };
};

function buildGraph(journeyKey: string, steps: Record<string, StepInfo>): FlowGraph {
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];
  let e = 0;
  const link = (source: string, target: string, sourceHandle = "next") => {
    edges.push({ id: `e${(e += 1)}`, source, target, sourceHandle });
  };
  const add = (id: string, type: string, x: number, y: number, data: any) =>
    nodes.push({ id, type, position: { x, y }, data });
  const tpl = (s: StepInfo, label: string) => ({
    label,
    templateName: s.templateName || "",
    language: s.templateLanguage || "pt_BR",
    params: s.templateParams || []
  });

  add("gatilho", "trigger_api", 0, 0, { label: "Evento recebido", eventKey: EVENT_BY_JOURNEY[journeyKey] });

  // Pesquisa (PSI) com ramificação por botão.
  if (steps.psi) {
    add("espera_psi", "wait", 0, 140, { label: "Esperar", ...toWait(steps.psi.offsetMinutes), base: "event" });
    add("psi", "ask", 0, 280, {
      ...tpl(steps.psi, steps.psi.name),
      mode: "template",
      buttons: ["Ótimo", "Pode melhorar"],
      timeoutAmount: 7,
      timeoutUnit: "days"
    });
    link("gatilho", "espera_psi");
    link("espera_psi", "psi");
    if (steps.cem) {
      add("cem", "send_template", -220, 460, tpl(steps.cem, steps.cem.name));
      link("psi", "cem", "opt_0");
      if (steps.agradecimento) {
        add("espera_agradecimento", "wait", -220, 600, {
          label: "Esperar",
          ...toWait(steps.agradecimento.offsetMinutes),
          base: "now"
        });
        add("agradecimento", "send_template", -220, 740, tpl(steps.agradecimento, steps.agradecimento.name));
        link("cem", "espera_agradecimento");
        link("espera_agradecimento", "agradecimento");
      }
    }
    add("qualidade", "notify", 220, 460, {
      label: "Avisar qualidade (nota 1–4)",
      target: "quality",
      text: QUALITY_TEXT
    });
    link("psi", "qualidade", "opt_1");
  }

  // Passos por tempo a partir do evento (em paralelo à pesquisa).
  let x = 520;
  ["parabens", "smd", "csi", "aniversario", "reengajar"].forEach(key => {
    const s = steps[key];
    if (!s) return;
    add(`espera_${key}`, "wait", x, 140, { label: "Esperar", ...toWait(s.offsetMinutes), base: "event" });
    add(key, "send_template", x, 280, tpl(s, s.name));
    link("gatilho", `espera_${key}`);
    link(`espera_${key}`, key);
    x += 260;
  });

  return { nodes, edges };
}


// ---------------------------------------------------------------------------
// Revisão de 16/12/2026 (validada com o Ryan): PSI completa (resposta escrita
// classificada pela IA, lembrete em 48h, acolhimento + tratativa no "Pode
// melhorar", {primeiro_nome}), avisos pelo número oficial e Visita em 4 toques
// que para sozinha quando o cliente compra/desiste. Templates: documento
// "Templates_Meta_Fluxos_Francauto.docx".
// ---------------------------------------------------------------------------

export const FLOWS_REVISION = "2026-12-16";

const CEM_TEXT =
  "Que bom saber, {primeiro_nome}! 😊 Nos próximos dias você poderá receber uma pesquisa oficial da Volkswagen sobre o seu atendimento. Sua opinião é muito importante para nós.";
const WELCOME_TEXT =
  "{primeiro_nome}, sentimos muito que a sua experiência não foi a ideal. Nosso gerente vai entrar em contato com você para entender e resolver. Se quiser, pode contar aqui mesmo o que aconteceu.";

interface Builder {
  nodes: FlowNode[];
  edges: FlowEdge[];
  add: (id: string, type: string, x: number, y: number, data: any) => void;
  link: (source: string, target: string, handle?: string) => void;
}

function builder(): Builder {
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];
  let e = 0;
  return {
    nodes,
    edges,
    add: (id, type, x, y, data) => nodes.push({ id, type, position: { x, y }, data }),
    link: (source, target, handle = "next") => edges.push({ id: `e${(e += 1)}`, source, target, sourceHandle: handle })
  };
}

const tplData = (label: string, templateName: string, params: string[] = ["{primeiro_nome}"]) => ({
  label,
  templateName,
  language: "pt_BR",
  params
});

const askData = (label: string, templateName: string, buttons: string[], amount: number, unit: string, params?: string[]) => ({
  ...tplData(label, templateName, params),
  mode: "template",
  buttons,
  timeoutAmount: amount,
  timeoutUnit: unit
});

export interface PipelineRef {
  pipelineId: number | "";
  stageId: number | "";
}

/** Pós-Vendas e Vendas: pesquisa completa + passos por tempo em paralelo. */
function buildSurveyGraph(kind: "pos_vendas" | "vendas", treatment: PipelineRef): FlowGraph {
  const b = builder();
  const { add, link } = b;
  const psiTemplate = kind === "pos_vendas" ? "psi_posvendas" : "psi_entrega";
  const ref = kind === "pos_vendas" ? "O.S." : "Entrega";

  add("gatilho", "trigger_api", 0, 0, { label: "Evento recebido", eventKey: EVENT_BY_JOURNEY[kind] });
  add("espera_psi", "wait", 0, 140, { label: "Esperar 24h", amount: 24, unit: "hours", base: "event" });
  add("psi", "ask", 0, 280, askData("Pesquisa (PSI)", psiTemplate, ["Ótimo", "Pode melhorar"], 48, "hours"));
  link("gatilho", "espera_psi");
  link("espera_psi", "psi");

  // Ótimo
  add("cem", "send_text", -460, 460, { label: "CEM (texto)", text: CEM_TEXT });
  add("espera_agradecimento", "wait", -460, 600, { label: "Esperar 7 dias", amount: 7, unit: "days", base: "now" });
  add("agradecimento", "send_template", -460, 740, tplData("Agradecimento", "agradecimento_psi"));
  link("cem", "espera_agradecimento");
  link("espera_agradecimento", "agradecimento");

  // Pode melhorar
  add("acolhimento", "send_text", -150, 460, { label: "Acolhimento (texto)", text: WELCOME_TEXT });
  add("qualidade", "notify", -150, 600, { label: "Avisar qualidade", target: "quality", text: "" });
  add("tratativa", "deal_create", -150, 740, {
    label: "Tratativa (negócio)",
    pipelineId: treatment.pipelineId,
    stageId: treatment.stageId,
    title: `Tratativa PSI ${ref} — {nome}`,
    value: ""
  });
  link("acolhimento", "qualidade");
  link("qualidade", "tratativa");

  // Resposta escrita: IA classifica (escolha o agente no bloco)
  add("classificar", "ai_classify", 160, 460, {
    label: "IA: entender a resposta",
    agentId: "",
    input: "reply",
    categories: [
      { label: "Ótimo", description: "cliente satisfeito, elogio, agradecimento, tudo certo" },
      { label: "Pode melhorar", description: "reclamação, insatisfação, problema, demora, atendimento ruim" }
    ],
    instructions: "Classifique a resposta do cliente à pesquisa de satisfação."
  });
  add("revisar", "notify", 160, 620, { label: "Qualidade revisa a resposta", target: "quality", text: "" });
  link("classificar", "cem", "cat_0");
  link("classificar", "acolhimento", "cat_1");
  link("classificar", "revisar", "other");
  link("classificar", "revisar", "fail");

  // Sem resposta em 48h: 1 lembrete
  add("lembrete", "ask", 460, 460, askData("Lembrete (48h)", "psi_lembrete", ["Ótimo", "Pode melhorar"], 5, "days"));

  link("psi", "cem", "opt_0");
  link("psi", "acolhimento", "opt_1");
  link("psi", "classificar", "other");
  link("psi", "lembrete", "timeout");
  link("lembrete", "cem", "opt_0");
  link("lembrete", "acolhimento", "opt_1");
  link("lembrete", "classificar", "other");

  // Passos por tempo a partir do evento (em paralelo à pesquisa)
  const timed =
    kind === "pos_vendas"
      ? [
          ["smd", "SMD (20 dias)", "smd_posvendas", 20, ["{primeiro_nome}"]],
          ["csi", "CSI (30 dias)", "csi_posvendas", 30, ["{primeiro_nome}"]]
        ]
      : [
          ["parabens", "Parabéns (7 dias)", "parabens_compra", 7, ["{primeiro_nome}"]],
          ["smd", "SMD (20 dias)", "smd_vendas", 20, ["{primeiro_nome}"]],
          ["csi", "CSI (30 dias)", "csi_vendas", 30, ["{primeiro_nome}"]],
          ["aniversario", "Aniversário (1 ano)", "aniversario_compra", 365, ["{primeiro_nome}", "{evento.modelo}"]]
        ];
  let x = 820;
  timed.forEach(([key, label, tpl, days, params]: any) => {
    add(`espera_${key}`, "wait", x, 140, { label: `Esperar ${days} dias`, amount: days, unit: "days", base: "event" });
    add(key, "send_template", x, 280, tplData(label, tpl, params));
    link("gatilho", `espera_${key}`);
    link(`espera_${key}`, key);
    x += 260;
  });
  return { nodes: b.nodes, edges: b.edges };
}

/** Visita na loja sem fechamento: 4 toques; interesse -> vendedor dono. */
function buildVisitGraph(): FlowGraph {
  const b = builder();
  const { add, link } = b;
  const seller = (id: string, x: number, y: number, motivo: string) =>
    add(id, "transfer", x, y, { label: "Vendedor (dono)", mode: "rodizio", queueId: "", motivo });

  add("gatilho", "trigger_api", 0, 0, { label: "Visita registrada", eventKey: EVENT_BY_JOURNEY.visita });
  add("espera_1h", "wait", 0, 140, { label: "Esperar 1h", amount: 1, unit: "hours", base: "event" });
  add("toque1", "ask", 0, 280, askData("Toque 1: obrigado pela visita", "visita_obrigado",
    ["Quero uma proposta", "Ainda estou pensando", "Já comprei"], 3, "days", ["{primeiro_nome}", "{evento.vendedor}"]));
  seller("vendedor1", -420, 440, "Pediu proposta depois da visita ({evento.interesse}). Resposta: {resposta}");
  add("ja_comprou", "notify", -140, 440, {
    label: "Avisar vendedor: já comprou",
    target: "owner",
    text: "Cliente da visita respondeu que JÁ COMPROU. Confirme e marque o negócio como ganho ou perdido."
  });
  link("gatilho", "espera_1h");
  link("espera_1h", "toque1");
  link("toque1", "vendedor1", "opt_0");
  link("toque1", "ja_comprou", "opt_2");
  link("toque1", "vendedor1", "other");

  add("espera_d3", "wait", 260, 440, { label: "Esperar até 3 dias da visita", amount: 3, unit: "days", base: "event" });
  link("toque1", "espera_d3", "opt_1");
  link("toque1", "espera_d3", "timeout");
  add("toque2", "ask", 260, 580, askData("Toque 2: condições", "visita_condicoes", ["Quero ver", "Agora não"], 4, "days",
    ["{primeiro_nome}", "{evento.vendedor}"]));
  seller("vendedor2", 0, 740, "Quer ver as condições ({evento.interesse}). Resposta: {resposta}");
  link("espera_d3", "toque2");
  link("toque2", "vendedor2", "opt_0");
  link("toque2", "vendedor2", "other");

  add("espera_d7", "wait", 520, 740, { label: "Esperar até 7 dias da visita", amount: 7, unit: "days", base: "event" });
  link("toque2", "espera_d7", "opt_1");
  link("toque2", "espera_d7", "timeout");
  add("toque3", "ask", 520, 880, askData("Toque 3: test-drive", "visita_testdrive", ["Quero agendar", "Agora não"], 8, "days"));
  seller("vendedor3", 260, 1040, "Quer agendar test-drive ({evento.interesse}). Resposta: {resposta}");
  link("espera_d7", "toque3");
  link("toque3", "vendedor3", "opt_0");
  link("toque3", "vendedor3", "other");

  add("espera_d15", "wait", 780, 1040, { label: "Esperar até 15 dias da visita", amount: 15, unit: "days", base: "event" });
  link("toque3", "espera_d15", "opt_1");
  link("toque3", "espera_d15", "timeout");
  add("toque4", "send_template", 780, 1180, tplData("Toque 4: último contato", "visita_ultimo_contato"));
  link("espera_d15", "toque4");
  return { nodes: b.nodes, edges: b.edges };
}

export const VISIT_STOP_RULES = { dealWon: true, dealLost: true, events: ["venda_faturada", "venda_entregue"] };

/** Funil/etapa de entrada para a tratativa (por nome do funil). */
async function treatmentPipeline(companyId: number, kind: "pos_vendas" | "vendas"): Promise<PipelineRef> {
  try {
    const pipelines = await CrmPipeline.findAll({ where: { companyId }, include: [{ model: CrmStage }] });
    const clean = (s: string) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const want = kind === "pos_vendas" ? /pos.?venda/ : /venda.*0\s?km|0\s?km/;
    const p = pipelines.find(pp => want.test(clean(pp.name)));
    const stage = (p?.stages || []).sort((a, z) => a.position - z.position).find(s => s.kind === "open");
    return p && stage ? { pipelineId: p.id, stageId: stage.id } : { pipelineId: "", stageId: "" };
  } catch (e) {
    return { pipelineId: "", stageId: "" };
  }
}

export async function revisedGraph(companyId: number, key: string): Promise<FlowGraph | null> {
  if (key === "pos_vendas" || key === "vendas") return buildSurveyGraph(key, await treatmentPipeline(companyId, key));
  if (key === "visita") return buildVisitGraph();
  return null;
}

/**
 * Coloca a revisão no RASCUNHO dos fluxos migrados (uma vez por empresa).
 * A versão publicada e as execuções em andamento não mudam: o Ryan revisa,
 * escolhe o agente de IA, publica e ativa.
 */
export async function upgradeDefaultFlows(companyId: number): Promise<void> {
  const done = await GetCompanySetting(companyId, "flowsRevision", "");
  if (done === FLOWS_REVISION) return;
  const flows = await Flow.findAll({ where: { companyId, key: ["pos_vendas", "vendas", "visita"] } });
  for (const flow of flows) {
    // eslint-disable-next-line no-await-in-loop
    const graph = await revisedGraph(companyId, flow.key);
    if (!graph) continue;
    const patch: any = {
      graph,
      hasDraftChanges: true,
      description: "Revisado em 16/12/2026. Vincule os templates aprovados, escolha o agente de IA (bloco \"IA: entender a resposta\"), publique e ative."
    };
    if (flow.key === "visita") {
      patch.name = "Visita na loja (sem fechamento)";
      if (!flow.stopRules) patch.stopRules = VISIT_STOP_RULES;
    }
    // eslint-disable-next-line no-await-in-loop
    await flow.update(patch);
    logger.info(`[Fluxos] rascunho do fluxo "${flow.name}" atualizado com a revisão ${FLOWS_REVISION} (empresa ${companyId})`);
  }
  // eslint-disable-next-line global-require
  const { default: Setting } = require("../../models/Setting");
  const [row] = await Setting.findOrCreate({
    where: { companyId, key: "flowsRevision" },
    defaults: { companyId, key: "flowsRevision", value: FLOWS_REVISION }
  });
  if (row.value !== FLOWS_REVISION) await row.update({ value: FLOWS_REVISION });
}

/** Cria (uma vez) os fluxos migrados das jornadas. Idempotente por key. */
export async function ensureDefaultFlows(companyId: number): Promise<void> {
  const existing = await Flow.findAll({ where: { companyId }, attributes: ["key"] });
  const have = new Set(existing.map(f => f.key).filter(Boolean));

  for (const bp of BLUEPRINT) {
    if (have.has(bp.key)) continue;

    // Aproveita templates já vinculados nas jornadas antigas (se houver).
    const steps: Record<string, StepInfo> = {};
    bp.steps.forEach(s => {
      steps[s.key] = {
        name: s.name,
        templateName: s.templateName,
        templateLanguage: "pt_BR",
        templateParams: s.templateParams,
        offsetMinutes: s.offsetMinutes
      };
    });
    try {
      // eslint-disable-next-line no-await-in-loop
      const journey = await AutomationJourney.findOne({
        where: { companyId, key: bp.key },
        include: [{ model: AutomationStep }]
      });
      (journey?.steps || []).forEach(s => {
        if (!steps[s.key]) return;
        steps[s.key] = {
          name: s.name || steps[s.key].name,
          templateName: s.templateName || steps[s.key].templateName,
          templateLanguage: s.templateLanguage || "pt_BR",
          templateParams: Array.isArray(s.templateParams) && s.templateParams.length
            ? s.templateParams
            : steps[s.key].templateParams,
          offsetMinutes: s.offsetMinutes ?? steps[s.key].offsetMinutes
        };
      });
    } catch (e) {
      // sem jornada antiga: usa o blueprint
    }

    // eslint-disable-next-line no-await-in-loop
    await Flow.create({
      companyId,
      key: bp.key,
      name: bp.key === "visita" ? "Visita na loja (sem fechamento)" : bp.name,
      description: "Vincule os templates aprovados, escolha o agente de IA (quando houver), publique e ative.",
      isActive: false,
      graph: (await revisedGraph(companyId, bp.key)) || buildGraph(bp.key, steps),
      stopRules: bp.key === "visita" ? VISIT_STOP_RULES : null,
      hasDraftChanges: true,
      sendWindow: DEFAULT_SEND_WINDOW,
      reentry: "per_reference"
    } as any);
    logger.info(`[Fluxos] fluxo "${bp.name}" criado a partir da jornada ${bp.key} (empresa ${companyId})`);
  }
  await upgradeDefaultFlows(companyId);
}

export default ensureDefaultFlows;
