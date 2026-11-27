import { i18n } from "../../translate/i18n";

export const DEAL_SOURCES = [
  "manual",
  "conversa",
  "campanha",
  "ia",
  "anuncio",
  "api",
  "indicacao",
  "loja",
  "fluxo"
];

export const sourceLabel = source =>
  i18n.t(`crm.sources.${source || "manual"}`);

export const formatCurrency = value =>
  Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  });

/** Dias desde uma data (para "há X dias nesta etapa"). */
export const daysSince = date => {
  if (!date) return 0;
  const ms = Date.now() - new Date(date).getTime();
  return Math.max(0, Math.floor(ms / (24 * 60 * 60 * 1000)));
};

export const formatDateTime = date =>
  date
    ? new Date(date).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      })
    : "";

export const stageKindLabel = kind =>
  i18n.t(`crm.stageKinds.${kind || "open"}`);

/** localStorage só para conveniência (funil selecionado); nunca quebra. */
export const safeStorage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      // ignore
    }
  }
};
