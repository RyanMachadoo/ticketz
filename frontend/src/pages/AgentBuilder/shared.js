import { i18n } from "../../translate/i18n";

/** Peças comuns da criação de agentes em time-line (22/12/2026). */
export const t = (k, o) =>
  i18n.t(`agentBuilder.${k}`, { ...o, interpolation: { escapeValue: false } });
export const m = k => i18n.t(`aiAgents.modal.${k}`);

export const STEPS = [
  "role",
  "voice",
  "script",
  "knowledge",
  "actions",
  "limits",
  "test"
];

export const AREAS = [
  "reception",
  "new_cars",
  "used_cars",
  "consortium",
  "service",
  "parts",
  "rental",
  "other"
];

const num = (v, fallback) =>
  v === undefined || v === null || v === "" ? fallback : Number(v);
const joined = v => (Array.isArray(v) ? v.join(", ") : v || "");

/** Configurações do agente (fora das instruções) no formato da tela. */
export const toConfig = (data, build) => ({
  name: data.name || "",
  apiKey: "",
  anthropicWorkspaceId: data.anthropicWorkspaceId || "",
  model: data.model || "",
  maxTokens: num(data.maxTokens, 1024),
  temperature: num(data.temperature, 0.7),
  maxToolSteps: num(data.maxToolSteps, 5),
  inactivityTimeoutMinutes: num(data.inactivityTimeoutMinutes, 0),
  conversationResetDays: num(data.conversationResetDays, 3),
  repeatTransferThreshold: num(data.repeatTransferThreshold, 3),
  campaigns: data.campaigns || [],
  sellers: (data.sellers || []).map(s => ({
    ...s,
    aliases: joined(s.aliases)
  })),
  sellerNotifyWhatsappId: data.sellerNotifyWhatsappId || "",
  sellerTemplateName: data.sellerTemplateName || "",
  sellerTemplateLang: data.sellerTemplateLang || "pt_BR",
  tools: data.tools || [],
  systemTools: data.systemTools || {},
  transferQueueId: data.transferQueueId || "",
  queueIds: build.draftQueueIds || data.queueIds || [],
  guardrails: {
    maxToolCallsPerTurn: data.guardrails?.maxToolCallsPerTurn || "",
    allowedDomains: joined(data.guardrails?.allowedDomains),
    blockedDomains: joined(data.guardrails?.blockedDomains),
    blockedKeywords: joined(data.guardrails?.blockedKeywords),
    maskPii: !!data.guardrails?.maskPii
  },
  systemPrompt: data.systemPrompt || ""
});

export const toPayload = (cfg, legacy) => {
  const { apiKey, systemPrompt, ...rest } = cfg;
  const out = {
    ...rest,
    anthropicWorkspaceId: cfg.anthropicWorkspaceId.trim() || null,
    sellerNotifyWhatsappId: cfg.sellerNotifyWhatsappId || null,
    sellerTemplateName: cfg.sellerTemplateName.trim() || null,
    transferQueueId: cfg.transferQueueId || null,
    guardrails: {
      ...cfg.guardrails,
      maxToolCallsPerTurn: Number(cfg.guardrails.maxToolCallsPerTurn) || 0
    }
  };
  if (apiKey.trim()) out.apiKey = apiKey.trim();
  // agente anterior à time-line: o texto ainda é editado direto
  if (legacy) out.systemPrompt = systemPrompt;
  return out;
};

export const usd = v =>
  `US$ ${Number(v || 0)
    .toFixed(2)
    .replace(".", ",")}`;
export const grade = v => Number(v).toFixed(1).replace(".", ",");
