/**
 * Modelos do Claude oferecidos no cadastro do agente (22/12/2026). Mesmas
 * regras do backend: services/AIAgentServices/ClaudeModels.ts.
 */
export const DEFAULT_CLAUDE_MODEL = "claude-haiku-5-5";

export const CLAUDE_MODELS = [
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", hint: "haiku" },
  { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", hint: "sonnet" },
  { id: "claude-opus-5-6", name: "Claude Opus 5.6", hint: "opus" }
];

/** Gerações antigas: só elas usam a temperatura. */
export const usesTemperature = model =>
  /claude-(instant|[123]\b|[123]-)|(haiku|sonnet)-4|opus-4(?!-[78])/.test(
    String(model || "").toLowerCase()
  );

export const isRetiredModel = model =>
  /claude-(instant|[123]\b|[123]-)|sonnet-4(-0|-5)?(-20\d{6}|-latest)?$|opus-4(-0|-1)?(-20\d{6}|-latest)?$/.test(
    String(model || "").toLowerCase()
  );
