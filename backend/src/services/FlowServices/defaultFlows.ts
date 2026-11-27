import Flow, { FlowGraph, FlowNode, FlowEdge } from "../../models/Flow";
import AutomationJourney from "../../models/AutomationJourney";
import AutomationStep from "../../models/AutomationStep";
import { BLUEPRINT } from "../AutomationServices/automationBlueprint";
import { DEFAULT_SEND_WINDOW } from "./flowRuntime";
import { logger } from "../../utils/logger";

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
      name: bp.name,
      description: "Migrado das automações de relacionamento. Revise os templates, publique e ative.",
      isActive: false,
      graph: buildGraph(bp.key, steps),
      hasDraftChanges: true,
      sendWindow: DEFAULT_SEND_WINDOW,
      reentry: "per_reference"
    } as any);
    logger.info(`[Fluxos] fluxo "${bp.name}" criado a partir da jornada ${bp.key} (empresa ${companyId})`);
  }
}

export default ensureDefaultFlows;
