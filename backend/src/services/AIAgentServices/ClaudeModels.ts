/**
 * O que cada geração do Claude aceita (22/12/2026). Fonte: guias de migração e
 * página "Model deprecations" da Anthropic.
 *
 *  - Modelos novos recusam temperature/top_p/top_k e pensam antes de responder
 *    (o pensamento conta no limite de tokens da resposta).
 *  - Alguns recusam também tool_choice forçado.
 *  - Modelos aposentados respondem com erro.
 */

export const DEFAULT_CLAUDE_MODEL = "claude-haiku-5-5";

const name = (model: any) => String(model || "").toLowerCase();

/** Gerações antigas: aceitam temperature e não pensam por padrão. */
export const isLegacyModel = (model: any): boolean =>
  /claude-(instant|[123]\b|[123]-)|(haiku|sonnet)-4|opus-4(?!-[78])/.test(
    name(model)
  );

/** Aceita obrigar a ferramenta (tool_choice "tool"/"any")? */
export const acceptsForcedTool = (model: any): boolean =>
  !/(sonnet|opus)-5-[5-9]|(sonnet|opus)-[6-9]|fable|mythos/.test(name(model));

/** Já saiu do ar na API da Anthropic? */
export const isRetiredModel = (model: any): boolean =>
  /claude-(instant|[123]\b|[123]-)|sonnet-4(-0|-5)?(-20\d{6}|-latest)?$|opus-4(-0|-1)?(-20\d{6}|-latest)?$/.test(
    name(model)
  );

// Espaço para o modelo pensar antes de escrever. É teto, não gasto.
const MIN_TOKENS_WITH_THINKING = 4096;

export const outputLimit = (model: any, maxTokens: any): number => {
  const n = Number(maxTokens) || 1024;
  return isLegacyModel(model) ? n : Math.max(n, MIN_TOKENS_WITH_THINKING);
};
