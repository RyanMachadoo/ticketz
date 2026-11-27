/**
 * Agenda dos conteúdos (horário de Brasília, UTC-3 sem horário de verão).
 *  once:    uma vez em date + time
 *  weekly:  nos dias da semana escolhidos (0 = domingo), a partir de date
 *  monthly: no dia do mês escolhido (1–28), a partir de date
 * endDate (opcional) encerra a repetição.
 */
export interface Schedule {
  mode: "once" | "weekly" | "monthly";
  date: string; // YYYY-MM-DD (início / data única)
  time: string; // HH:MM
  weekdays?: number[];
  dayOfMonth?: number;
  endDate?: string | null;
}

const BRT = 3 * 3600 * 1000;
const DAY = 24 * 3600 * 1000;

export function sanitizeSchedule(raw: any): Schedule | null {
  const mode = ["once", "weekly", "monthly"].includes(raw?.mode) ? raw.mode : null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(raw?.date || "")) ? String(raw.date) : null;
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(raw?.time || "")) ? String(raw.time) : null;
  if (!mode || !date || !time) return null;
  const s: Schedule = { mode, date, time };
  if (mode === "weekly") {
    const w = (Array.isArray(raw.weekdays) ? raw.weekdays : []).map(Number).filter((n: number) => n >= 0 && n <= 6);
    if (!w.length) return null;
    s.weekdays = Array.from(new Set<number>(w)).sort();
  }
  if (mode === "monthly") {
    const dm = Math.floor(Number(raw.dayOfMonth));
    if (!(dm >= 1 && dm <= 28)) return null;
    s.dayOfMonth = dm;
  }
  if (mode !== "once" && /^\d{4}-\d{2}-\d{2}$/.test(String(raw?.endDate || ""))) s.endDate = String(raw.endDate);
  return s;
}

/** Data/hora em Brasília -> Date (UTC). */
const brtDate = (ymd: string, hm: string): Date => new Date(`${ymd}T${hm}:00-03:00`);
const ymdOf = (d: Date): string => new Date(d.getTime() - BRT).toISOString().slice(0, 10);

/** Próxima ocorrência estritamente depois de `after` (ou null se acabou). */
export function nextOccurrence(s: Schedule, after: Date): Date | null {
  if (s.mode === "once") {
    const at = brtDate(s.date, s.time);
    return at > after ? at : null;
  }
  const start = brtDate(s.date, "00:00");
  const end = s.endDate ? brtDate(s.endDate, "23:59") : null;
  let cursor = new Date(Math.max(start.getTime(), after.getTime() - DAY));
  for (let i = 0; i < 800; i += 1) {
    const ymd = ymdOf(cursor);
    const at = brtDate(ymd, s.time);
    const dow = new Date(`${ymd}T12:00:00-03:00`).getUTCDay();
    const dom = Number(ymd.slice(8, 10));
    const match = s.mode === "weekly" ? (s.weekdays || []).includes(dow) : dom === s.dayOfMonth;
    if (end && at > end) return null;
    if (match && at > after && at >= start) return at;
    cursor = new Date(cursor.getTime() + DAY);
  }
  return null;
}

/** Chave da ocorrência (YYYY-MM-DDTHH:MM em Brasília). */
export const occurrenceKey = (d: Date): string => new Date(d.getTime() - BRT).toISOString().slice(0, 16);
