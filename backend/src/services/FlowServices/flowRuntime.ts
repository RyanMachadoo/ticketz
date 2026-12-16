import { FlowSendWindow } from "../../models/Flow";

/**
 * Utilidades do motor de fluxos: variáveis, condições e janela de envio.
 *
 * Variáveis no formato das campanhas ({nome}), que o Ryan já usa:
 *   {nome} {primeiro_nome} {numero} {email} {referencia} {resposta}
 *   {vendedor} {vendedor_nome} (dono do cliente na carteira)
 *   {negocio.titulo} {negocio.valor} {negocio.etapa} {negocio.funil}
 *   {evento.CAMPO} ou só {CAMPO} (campos enviados no evento da API, ex.: {loja})
 *   {api.ID_DO_BLOCO.caminho} (retorno de um bloco "Chamar API")
 *   {sistema.ID_DO_BLOCO.campo} (registro achado por "Consultar sistema")
 *   {ia.ID_DO_BLOCO.campo} (resultado de um bloco de IA: texto, categoria...)
 */

export interface FlowVars {
  contact: { name?: string; number?: string; email?: string };
  event: Record<string, any>;
  reference?: string | null;
  reply?: { text?: string; option?: string | null };
  deal?: { title?: string; value?: any; stage?: string; pipeline?: string } | null;
  http?: Record<string, { status?: number; data?: any }>;
  // registros achados pelo bloco "Consultar sistema", por id do bloco
  records?: Record<string, any>;
  // resultados dos blocos de IA, por id do bloco
  ai?: Record<string, any>;
  // dono do cliente na carteira (16/12/2026)
  seller?: { name?: string } | null;
}

const stripAccents = (s: string): string =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
export const norm = (s: any): string =>
  stripAccents(String(s ?? "")).toLowerCase().trim();

/** Lê um caminho "a.b.0.c" de um objeto. */
export function getPath(obj: any, path: string): any {
  return String(path || "")
    .split(".")
    .filter(Boolean)
    .reduce((acc: any, key) => (acc === undefined || acc === null ? undefined : acc[key]), obj);
}

/** Resolve o valor de uma variável (sem chaves). */
export function resolveVar(name: string, vars: FlowVars): any {
  const key = String(name || "").trim();
  const contactName = vars.contact?.name || "";
  switch (key) {
    case "nome":
      return contactName;
    case "primeiro_nome":
      return contactName.split(" ")[0] || "";
    case "numero":
      return vars.contact?.number || "";
    case "email":
      return vars.contact?.email || "";
    case "referencia":
      return vars.reference || "";
    case "resposta":
      return vars.reply?.text || "";
    case "vendedor":
      return String(vars.seller?.name || "").split(" ")[0] || "";
    case "vendedor_nome":
      return vars.seller?.name || "";
    default:
      break;
  }
  if (key.startsWith("negocio.")) {
    const field = key.slice(8);
    const map: Record<string, any> = {
      titulo: vars.deal?.title,
      valor: vars.deal?.value,
      etapa: vars.deal?.stage,
      funil: vars.deal?.pipeline
    };
    return map[field];
  }
  if (key.startsWith("evento.")) return getPath(vars.event, key.slice(7));
  if (key.startsWith("ia.")) {
    const [, nodeId, ...rest] = key.split(".");
    const res = vars.ai?.[nodeId];
    if (!res) return undefined;
    if (!rest.length) return res.texto ?? res.categoria;
    return getPath(res, rest.join("."));
  }
  if (key.startsWith("sistema.")) {
    const [, nodeId, ...rest] = key.split(".");
    const rec = vars.records?.[nodeId];
    if (!rec) return undefined;
    if (!rest.length) return rec.titulo;
    return getPath(rec, rest.join("."));
  }
  if (key.startsWith("api.")) {
    const [, nodeId, ...rest] = key.split(".");
    const res = vars.http?.[nodeId];
    if (!res) return undefined;
    if (!rest.length) return res.data;
    if (rest[0] === "status") return res.status;
    return getPath(res.data, rest.join("."));
  }
  return getPath(vars.event, key);
}

const stringify = (v: any): string => {
  if (v === undefined || v === null) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

/** Substitui {variavel} no texto. Variável desconhecida vira vazio. */
export function render(text: any, vars: FlowVars): string {
  return String(text ?? "").replace(/\{([a-zA-Z0-9_.\-]+)\}/g, (_m, name) =>
    stringify(resolveVar(name, vars))
  );
}

export interface ConditionRule {
  field: string; // nome da variável, ex.: "resposta", "loja", "negocio.valor"
  op: string; // equals | not_equals | contains | not_contains | gt | lt | exists | not_exists | in
  value?: any;
}

const toNumber = (v: any): number => {
  if (typeof v === "number") return v;
  const s = String(v ?? "").replace(/[^\d.,-]/g, "");
  const n = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s);
  return Number.isFinite(n) ? n : NaN;
};

export function evalRule(rule: ConditionRule, vars: FlowVars): boolean {
  const actual = resolveVar(rule.field, vars);
  const expected = render(rule.value ?? "", vars);
  switch (rule.op) {
    case "equals":
      return norm(actual) === norm(expected);
    case "not_equals":
      return norm(actual) !== norm(expected);
    case "contains":
      return norm(actual).includes(norm(expected));
    case "not_contains":
      return !norm(actual).includes(norm(expected));
    case "gt":
      return toNumber(actual) > toNumber(expected);
    case "lt":
      return toNumber(actual) < toNumber(expected);
    case "exists":
      return actual !== undefined && actual !== null && String(actual) !== "";
    case "not_exists":
      return actual === undefined || actual === null || String(actual) === "";
    case "in":
      return expected
        .split(",")
        .map(norm)
        .filter(Boolean)
        .includes(norm(actual));
    default:
      return false;
  }
}

export function evalCondition(
  rules: ConditionRule[],
  match: "all" | "any",
  vars: FlowVars
): boolean {
  const list = Array.isArray(rules) ? rules : [];
  if (!list.length) return false;
  return match === "any"
    ? list.some(r => evalRule(r, vars))
    : list.every(r => evalRule(r, vars));
}

// ---------------- Janela de envio ----------------

/**
 * Padrão validado com o Ryan (27/11/2026): seg a sex 8h–18h, sáb 8h–12h,
 * domingo fechado. Horário de Brasília (UTC-3, sem horário de verão).
 */
export const DEFAULT_SEND_WINDOW: FlowSendWindow = {
  enabled: true,
  days: {
    "0": null,
    "1": [8, 18],
    "2": [8, 18],
    "3": [8, 18],
    "4": [8, 18],
    "5": [8, 18],
    "6": [8, 12]
  }
};

const BRT_OFFSET_MS = -3 * 60 * 60 * 1000;

/**
 * Próximo instante permitido para enviar (a própria data se já estiver dentro
 * da janela). Janela desligada => envia na hora.
 */
export function nextAllowedTime(date: Date, window?: FlowSendWindow | null): Date {
  const w = window || DEFAULT_SEND_WINDOW;
  if (!w.enabled) return date;
  const days = w.days || {};
  const hasAnyDay = Object.values(days).some(v => Array.isArray(v) && v[1] > v[0]);
  if (!hasAnyDay) return date;

  // Trabalha no "relógio de Brasília" deslocando o UTC.
  const local = new Date(date.getTime() + BRT_OFFSET_MS);
  for (let i = 0; i < 8; i += 1) {
    const day = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + i));
    const range = days[String(day.getUTCDay())];
    if (Array.isArray(range) && range[1] > range[0]) {
      const start = day.getTime() + range[0] * 3600 * 1000;
      const end = day.getTime() + range[1] * 3600 * 1000;
      const nowLocal = local.getTime();
      if (i === 0 && nowLocal >= start && nowLocal < end) return date;
      if (nowLocal < start) return new Date(start - BRT_OFFSET_MS);
    }
  }
  return date;
}
