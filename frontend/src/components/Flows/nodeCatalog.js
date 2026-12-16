import FlashOnIcon from "@material-ui/icons/FlashOn";
import AccountTreeIcon from "@material-ui/icons/AccountTree";
import ChatIcon from "@material-ui/icons/Chat";
import TouchAppIcon from "@material-ui/icons/TouchApp";
import TimerIcon from "@material-ui/icons/Timer";
import HourglassEmptyIcon from "@material-ui/icons/HourglassEmpty";
import CallSplitIcon from "@material-ui/icons/CallSplit";
import ShuffleIcon from "@material-ui/icons/Shuffle";
import SendIcon from "@material-ui/icons/Send";
import SmsIcon from "@material-ui/icons/Sms";
import QuestionAnswerIcon from "@material-ui/icons/QuestionAnswer";
import NotificationsActiveIcon from "@material-ui/icons/NotificationsActive";
import SwapHorizIcon from "@material-ui/icons/SwapHoriz";
import AddBoxIcon from "@material-ui/icons/AddBox";
import TrendingFlatIcon from "@material-ui/icons/TrendingFlat";
import PersonAddIcon from "@material-ui/icons/PersonAdd";
import LocalOfferIcon from "@material-ui/icons/LocalOffer";
import FindInPageIcon from "@material-ui/icons/FindInPage";
import StyleIcon from "@material-ui/icons/Style";
import CreateIcon from "@material-ui/icons/Create";
import AssignmentTurnedInIcon from "@material-ui/icons/AssignmentTurnedIn";
import AndroidIcon from "@material-ui/icons/Android";
import HttpIcon from "@material-ui/icons/Http";
import PublicIcon from "@material-ui/icons/Public";
import { i18n } from "../../translate/i18n";

/**
 * Catálogo de blocos do editor (espelha backend/services/FlowServices/
 * flowCatalog.ts). Cada bloco: categoria, ícone, cor, dados iniciais e saídas.
 */
export const CATEGORIES = [
  { key: "trigger", color: "#6A1B9A" },
  { key: "logic", color: "#455A64" },
  { key: "whatsapp", color: "#2E7D32" },
  { key: "crm", color: "#1565C0" },
  { key: "integration", color: "#EF6C00" },
  { key: "ai", color: "#AD1457" }
];

export const NODE_DEFS = {
  trigger_api: {
    category: "trigger",
    icon: FlashOnIcon,
    outputs: ["next"],
    defaults: { eventKey: "" }
  },
  trigger_deal: {
    category: "trigger",
    icon: AccountTreeIcon,
    outputs: ["next"],
    defaults: { pipelineId: "", on: "created", stageId: "" }
  },
  trigger_message: {
    category: "trigger",
    icon: ChatIcon,
    outputs: ["next"],
    defaults: { whatsappId: "", match: "keywords", keywords: [] }
  },
  trigger_manual: {
    category: "trigger",
    icon: TouchAppIcon,
    outputs: ["next"],
    defaults: {}
  },
  wait: {
    category: "logic",
    icon: TimerIcon,
    outputs: ["next"],
    defaults: { amount: 1, unit: "days", base: "now" }
  },
  wait_reply: {
    category: "logic",
    icon: HourglassEmptyIcon,
    outputs: ["reply", "timeout"],
    defaults: { timeoutAmount: 1, timeoutUnit: "days" }
  },
  condition: {
    category: "logic",
    icon: CallSplitIcon,
    outputs: ["yes", "no"],
    defaults: {
      match: "all",
      rules: [{ field: "resposta", op: "equals", value: "" }]
    }
  },
  split: {
    category: "logic",
    icon: ShuffleIcon,
    outputs: ["a", "b"],
    defaults: { percentA: 50 }
  },
  send_template: {
    category: "whatsapp",
    icon: SendIcon,
    outputs: ["next", "fail"],
    defaults: { templateName: "", language: "pt_BR", params: [] }
  },
  send_text: {
    category: "whatsapp",
    icon: SmsIcon,
    outputs: ["next", "fail"],
    defaults: { text: "" }
  },
  ask: {
    category: "whatsapp",
    icon: QuestionAnswerIcon,
    outputs: [],
    defaults: {
      mode: "template",
      templateName: "",
      language: "pt_BR",
      params: [],
      text: "",
      buttons: [],
      timeoutAmount: 7,
      timeoutUnit: "days"
    }
  },
  notify: {
    category: "whatsapp",
    icon: NotificationsActiveIcon,
    outputs: ["next", "fail"],
    defaults: { target: "quality", number: "", text: "" }
  },
  transfer: {
    category: "whatsapp",
    icon: SwapHorizIcon,
    outputs: ["next", "fail"],
    defaults: { mode: "rodizio", queueId: "", motivo: "" }
  },
  deal_create: {
    category: "crm",
    icon: AddBoxIcon,
    outputs: ["next", "fail"],
    defaults: {
      pipelineId: "",
      stageId: "",
      title: "{nome}",
      value: "",
      userId: ""
    }
  },
  deal_move: {
    category: "crm",
    icon: TrendingFlatIcon,
    outputs: ["next", "fail"],
    defaults: { pipelineId: "", stageId: "", lostReason: "" }
  },
  deal_assign: {
    category: "crm",
    icon: PersonAddIcon,
    outputs: ["next", "fail"],
    defaults: { userId: "" }
  },
  tag: {
    category: "crm",
    icon: LocalOfferIcon,
    outputs: ["next", "fail"],
    defaults: { tagId: "" }
  },
  consult: {
    category: "crm",
    icon: FindInPageIcon,
    outputs: ["found", "not_found"],
    defaults: {
      sourceKey: "",
      kind: "os",
      statuses: "",
      withinDays: "",
      match: "all",
      rules: []
    }
  },
  http: {
    category: "integration",
    icon: HttpIcon,
    outputs: ["ok", "fail"],
    defaults: { method: "POST", url: "", headers: [], body: "" }
  },
  webhook: {
    category: "integration",
    icon: PublicIcon,
    outputs: ["next"],
    defaults: { event: "" }
  },
  ai_classify: {
    category: "ai",
    icon: StyleIcon,
    outputs: [],
    defaults: {
      agentId: "",
      input: "reply",
      text: "",
      instructions: "",
      categories: [
        { label: "Interessado", description: "" },
        { label: "Sem interesse", description: "" }
      ]
    }
  },
  ai_generate: {
    category: "ai",
    icon: CreateIcon,
    outputs: ["next", "fail"],
    defaults: { agentId: "", instructions: "", maxChars: 600, send: false }
  },
  ai_extract: {
    category: "ai",
    icon: AssignmentTurnedInIcon,
    outputs: ["next", "fail"],
    defaults: {
      agentId: "",
      input: "conversation",
      text: "",
      instructions: "",
      fields: [
        { key: "modelo_interesse", type: "text", description: "", target: "" }
      ]
    }
  },
  ai_agent: {
    category: "ai",
    icon: AndroidIcon,
    outputs: ["goal", "transferred", "timeout"],
    defaults: { agentId: "", goal: "", timeoutAmount: 1, timeoutUnit: "days" }
  }
};

export const categoryColor = category =>
  (CATEGORIES.find(c => c.key === category) || {}).color || "#607D8B";

export const nodeLabel = type => i18n.t(`flows.nodes.${type}.title`);

/** Saídas de um bloco (a pergunta: uma por opção + outra resposta + prazo). */
export const outputsOf = node => {
  if (node.type === "ai_classify") {
    const cats = Array.isArray(node.data?.categories)
      ? node.data.categories
      : [];
    return [...cats.map((_, i) => `cat_${i}`), "other", "fail"];
  }
  if (node.type === "ask") {
    const buttons = Array.isArray(node.data?.buttons) ? node.data.buttons : [];
    return [...buttons.map((_, i) => `opt_${i}`), "other", "timeout"];
  }
  return NODE_DEFS[node.type]?.outputs || [];
};

export const outputLabel = (node, handle) => {
  if (handle.startsWith("cat_")) {
    const i = Number(handle.slice(4));
    return node.data?.categories?.[i]?.label || `${i + 1}`;
  }
  if (handle.startsWith("opt_")) {
    const i = Number(handle.slice(4));
    return node.data?.buttons?.[i] || `${i + 1}`;
  }
  return i18n.t(`flows.outputs.${handle}`);
};

const unitLabel = (amount, unit) =>
  `${amount} ${i18n.t(`flows.units.${unit || "minutes"}`)}`;

/** Resumo de uma linha mostrado dentro do bloco. */
export const nodeSummary = (node, ctx = {}) => {
  const d = node.data || {};
  const pipelineName = id =>
    (ctx.pipelines || []).find(p => p.id === Number(id))?.name;
  const stageName = id => {
    for (const p of ctx.pipelines || []) {
      const s = (p.stages || []).find(st => st.id === Number(id));
      if (s) return `${p.name} › ${s.name}`;
    }
    return null;
  };
  switch (node.type) {
    case "trigger_api":
      return d.eventKey ? `"${d.eventKey}"` : i18n.t("flows.summary.configure");
    case "trigger_deal":
      return (
        [
          pipelineName(d.pipelineId),
          i18n.t(`flows.dealOn.${d.on || "created"}`),
          d.stageId ? stageName(d.stageId) : null
        ]
          .filter(Boolean)
          .join(" · ") || i18n.t("flows.summary.configure")
      );
    case "trigger_message":
      return d.match === "keywords"
        ? (d.keywords || []).filter(Boolean).join(", ") ||
            i18n.t("flows.summary.configure")
        : i18n.t("flows.summary.anyMessage");
    case "trigger_manual":
      return i18n.t("flows.summary.manual");
    case "wait":
      return `${unitLabel(d.amount, d.unit)}${d.base === "event" ? ` ${i18n.t("flows.summary.afterEvent")}` : ""}`;
    case "wait_reply":
      return `${i18n.t("flows.summary.upTo")} ${unitLabel(d.timeoutAmount, d.timeoutUnit)}`;
    case "condition":
      return (d.rules || [])
        .map(r =>
          `${r.field} ${i18n.t(`flows.ops.${r.op}`)} ${r.value ?? ""}`.trim()
        )
        .join(d.match === "any" ? " OU " : " E ");
    case "split":
      return `A ${d.percentA || 50}% · B ${100 - (d.percentA || 50)}%`;
    case "send_template":
      return d.templateName || i18n.t("flows.summary.configure");
    case "send_text":
      return d.text
        ? String(d.text).slice(0, 60)
        : i18n.t("flows.summary.configure");
    case "ask":
      return d.mode === "text"
        ? String(d.text || "").slice(0, 60)
        : d.templateName || i18n.t("flows.summary.configure");
    case "notify":
      return d.target === "quality"
        ? i18n.t("flows.summary.quality")
        : d.target === "owner"
          ? i18n.t("flows.summary.owner")
          : d.number || i18n.t("flows.summary.configure");
    case "transfer":
      return d.mode === "rodizio"
        ? i18n.t("flows.summary.rodizio")
        : (ctx.queues || []).find(q => q.id === Number(d.queueId))?.name ||
            i18n.t("flows.summary.configure");
    case "deal_create":
      return stageName(d.stageId) || i18n.t("flows.summary.configure");
    case "deal_move":
      return stageName(d.stageId) || i18n.t("flows.summary.configure");
    case "deal_assign":
      return (
        (ctx.users || []).find(u => u.id === Number(d.userId))?.name ||
        i18n.t("flows.summary.configure")
      );
    case "consult": {
      const kindKey = `crmRecords.kinds.${d.kind}`;
      const kind = i18n.t(kindKey) === kindKey ? d.kind : i18n.t(kindKey);
      const source = d.sourceKey
        ? (ctx.sources || []).find(s => s.key === d.sourceKey)?.name ||
          d.sourceKey
        : null;
      return (
        [
          kind,
          source,
          d.statuses ? `"${d.statuses}"` : null,
          Number(d.withinDays) > 0
            ? `${d.withinDays} ${i18n.t("flows.units.days")}`
            : null
        ]
          .filter(Boolean)
          .join(" · ") || i18n.t("flows.summary.configure")
      );
    }
    case "tag":
      return (
        (ctx.tags || []).find(t => t.id === Number(d.tagId))?.name ||
        i18n.t("flows.summary.configure")
      );
    case "http":
      return d.url
        ? `${d.method || "GET"} ${d.url}`
        : i18n.t("flows.summary.configure");
    case "webhook":
      return `flow.${d.event || "custom"}`;
    case "ai_classify":
    case "ai_generate":
    case "ai_extract":
    case "ai_agent": {
      const agent = (ctx.agents || []).find(a => a.id === Number(d.agentId));
      const what =
        node.type === "ai_classify"
          ? (d.categories || [])
              .map(c => c.label)
              .filter(Boolean)
              .join(" / ")
          : node.type === "ai_generate"
            ? String(d.instructions || "").slice(0, 60)
            : node.type === "ai_extract"
              ? (d.fields || [])
                  .map(f => f.key)
                  .filter(Boolean)
                  .join(", ")
              : String(d.goal || "").slice(0, 60);
      return (
        [agent?.name, what].filter(Boolean).join(" · ") ||
        i18n.t("flows.summary.configure")
      );
    }
    default:
      return "";
  }
};

/** Variáveis disponíveis nos textos (mesmo formato das campanhas). */
export const VARIABLES = [
  "{nome}",
  "{primeiro_nome}",
  "{numero}",
  "{email}",
  "{referencia}",
  "{resposta}",
  "{negocio.titulo}",
  "{negocio.valor}",
  "{negocio.etapa}",
  "{evento.CAMPO}",
  "{api.ID_DO_BLOCO.campo}",
  "{sistema.ID_DO_BLOCO.campo}",
  "{ia.ID_DO_BLOCO.campo}"
];

let seq = 0;
export const newNodeId = type =>
  `${type.replace(/^trigger_/, "gatilho_")}_${Date.now().toString(36)}${(seq += 1)}`;
