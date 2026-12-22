import axios from "axios";
import { Op, Transaction } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import Appointment from "../../models/Appointment";
import AppointmentResource from "../../models/AppointmentResource";
import AppointmentType from "../../models/AppointmentType";
import Contact from "../../models/Contact";
import CrmDeal from "../../models/CrmDeal";
import CrmTask from "../../models/CrmTask";
import FollowUpRule from "../../models/FollowUpRule";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import AIAgent from "../../models/AIAgent";
import {
  Access,
  asWhere,
  byPersonSql
} from "../AccessServices/AccessService";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import { getOwner } from "../WalletServices/WalletService";
import {
  prettyPhone,
  sendTeamNotice
} from "../TeamNotifyServices/TeamNotifyService";

/**
 * Agendamentos (18/12/2026, validado com o Ryan).
 *
 *  - Tipos: test-drive, visita à loja, avaliação de usado (com os
 *    colaboradores de APOIO, cada um com sua agenda) e revisão/serviço na
 *    oficina (horários livres dos consultores técnicos lidos NA HORA do API
 *    interno do Ryan, que lê o Bravos; o CT lança no Bravos manualmente).
 *  - Test-drive usa os carros cadastrados (um test-drive por carro por horário).
 *  - A IA marca direto nos horários livres; a equipe recebe aviso.
 *  - Lembretes ao cliente na véspera (18h) e 2h antes, com Confirmar /
 *    Remarcar / Cancelar; aviso à equipe 2h antes.
 *  - Não compareceu → tarefa para remarcar (da IA, se as tarefas da IA
 *    estiverem ligadas; senão do vendedor/apoio).
 * Horários em Brasília (UTC-3, sem horário de verão).
 */

export const TYPE_KEYS = [
  "test_drive",
  "visit",
  "trade_in",
  "service"
] as const;
export type AppointmentTypeKey = (typeof TYPE_KEYS)[number];
export const SUPPORT_TYPES = ["test_drive", "visit", "trade_in"];
export const ACTIVE_STATUSES = ["scheduled", "confirmed"];
const STATUSES = ["scheduled", "confirmed", "done", "no_show", "canceled"];

const BRT = 3 * 3600e3;
const STORE_HOURS = {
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
const SERVICE_HOURS = {
  enabled: true,
  days: {
    "0": null,
    "1": [7, 17],
    "2": [7, 17],
    "3": [7, 17],
    "4": [7, 17],
    "5": [7, 17],
    "6": [7, 11]
  }
};

const DEFAULT_TYPES: Record<AppointmentTypeKey, any> = {
  test_drive: {
    name: "Test-drive",
    durationMinutes: 30,
    hours: STORE_HOURS,
    minNoticeMinutes: 120,
    maxDaysAhead: 14,
    isActive: true
  },
  visit: {
    name: "Visita à loja",
    durationMinutes: 60,
    hours: STORE_HOURS,
    minNoticeMinutes: 60,
    maxDaysAhead: 21,
    isActive: true
  },
  trade_in: {
    name: "Avaliação de usado",
    durationMinutes: 30,
    hours: STORE_HOURS,
    minNoticeMinutes: 120,
    maxDaysAhead: 14,
    isActive: true
  },
  service: {
    name: "Revisão / serviço na oficina",
    durationMinutes: 60,
    hours: SERVICE_HOURS,
    minNoticeMinutes: 240,
    maxDaysAhead: 30,
    isActive: false
  }
};

const DAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const DAYS_LONG = [
  "domingo",
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado"
];

/* ------------------------------------------------------------------ */
/* Datas (Brasília)                                                    */
/* ------------------------------------------------------------------ */

const local = (d: Date) => new Date(d.getTime() - BRT);
export const localDate = (d: Date) => local(d).toISOString().slice(0, 10);
export const localTime = (d: Date) => local(d).toISOString().slice(11, 16);
const fromLocal = (dateStr: string, minutes: number) =>
  new Date(Date.parse(`${dateStr}T00:00:00Z`) + minutes * 60e3 + BRT);
export const fmtWhen = (d: Date) => {
  const l = local(d);
  return `${DAYS[l.getUTCDay()]} ${String(l.getUTCDate()).padStart(2, "0")}/${String(l.getUTCMonth() + 1).padStart(2, "0")} às ${localTime(d)}`;
};
const addDays = (dateStr: string, n: number) =>
  new Date(Date.parse(`${dateStr}T00:00:00Z`) + n * 864e5)
    .toISOString()
    .slice(0, 10);

/** "2026-12-20 10:00" / "2026-12-20T10:00" / ISO com fuso → Date (padrão Brasília). */
export function parseLocalDateTime(raw: any): Date | null {
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? null : raw;
  const s = String(raw ?? "").trim();
  const m = s.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/
  );
  if (!m) return null;
  const [, y, mo, d, h, mi, tz] = m;
  const zone = tz
    ? tz === "Z"
      ? "Z"
      : tz.length === 5
        ? `${tz.slice(0, 3)}:${tz.slice(3)}`
        : tz
    : "-03:00";
  const date = new Date(`${y}-${mo}-${d}T${h}:${mi}:00${zone}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

const isDateStr = (v: any) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""));

/* ------------------------------------------------------------------ */
/* Tipos, carros e configurações                                       */
/* ------------------------------------------------------------------ */

const emit = (companyId: number, action: string, data: any) => {
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit(`company-${companyId}-appointment`, { action, id: data?.id }); // cada um busca o que pode ver
  } catch (e) {
    // best-effort
  }
};

/** Garante os 4 tipos padrão da empresa. */
export async function ensureTypes(
  companyId: number
): Promise<AppointmentType[]> {
  const existing = await AppointmentType.findAll({ where: { companyId } });
  const have = new Set(existing.map(t => t.key));
  const missing = TYPE_KEYS.filter(k => !have.has(k));
  // eslint-disable-next-line no-restricted-syntax
  for (const key of missing) {
    // eslint-disable-next-line no-await-in-loop
    await AppointmentType.findOrCreate({
      where: { companyId, key },
      defaults: { companyId, key, ...DEFAULT_TYPES[key] } as any
    });
  }
  return missing.length
    ? AppointmentType.findAll({ where: { companyId }, order: [["id", "ASC"]] })
    : existing.sort((a, b) => a.id - b.id);
}

export const serializeType = (t: AppointmentType) => ({
  id: t.id,
  key: t.key,
  name: t.name,
  isActive: t.isActive,
  durationMinutes: t.durationMinutes,
  hours:
    t.hours || DEFAULT_TYPES[t.key as AppointmentTypeKey]?.hours || STORE_HOURS,
  minNoticeMinutes: t.minNoticeMinutes,
  maxDaysAhead: t.maxDaysAhead,
  location: t.location || "",
  instructions: t.instructions || "",
  reminderTemplateName: t.reminderTemplateName || "",
  reminderTemplateLanguage: t.reminderTemplateLanguage || "pt_BR",
  reminderTemplateParams: t.reminderTemplateParams || [],
  usesSupport: SUPPORT_TYPES.includes(t.key),
  usesCars: t.key === "test_drive",
  ...(t.key === "service"
    ? {
        apiUrl: t.config?.apiUrl || "",
        apiTokenSet: !!t.config?.apiToken,
        apiTokenHint: t.config?.apiToken
          ? `…${String(t.config.apiToken).slice(-4)}`
          : "",
        notifyNumber: t.config?.notifyNumber || ""
      }
    : {})
});

const clean = (v: any, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);
const intIn = (v: any, min: number, max: number, def: number) => {
  const n = Math.floor(Number(v));
  if (v === undefined || v === null || v === "" || Number.isNaN(n)) return def;
  return Math.max(min, Math.min(max, n));
};

const sanitizeHours = (w: any) => {
  if (!w || typeof w !== "object") return STORE_HOURS;
  const days: Record<string, [number, number] | null> = {};
  for (let d = 0; d < 7; d += 1) {
    const r = w.days?.[String(d)];
    if (Array.isArray(r)) {
      const start = Math.max(0, Math.min(23, Math.floor(Number(r[0]))));
      const end = Math.max(1, Math.min(24, Math.floor(Number(r[1]))));
      days[String(d)] = end > start ? [start, end] : null;
    } else days[String(d)] = null;
  }
  return { enabled: true, days };
};

export async function settings(companyId: number) {
  const [types, cars, support] = await Promise.all([
    ensureTypes(companyId),
    AppointmentResource.findAll({
      where: { companyId },
      order: [["name", "ASC"]]
    }),
    User.findAll({
      where: { companyId, isSupport: true },
      attributes: ["id", "name", "whatsappNumber"],
      order: [["name", "ASC"]]
    })
  ]);
  return {
    types: types.map(serializeType),
    cars: cars.map(c => ({
      id: c.id,
      name: c.name,
      plate: c.plate || "",
      notes: c.notes || "",
      isActive: c.isActive
    })),
    support: support.map(u => ({
      id: u.id,
      name: u.name,
      hasWhatsapp:
        String(u.whatsappNumber || "").replace(/\D/g, "").length >= 10
    }))
  };
}

export async function updateType(companyId: number, id: number, data: any) {
  const type = await AppointmentType.findOne({ where: { id, companyId } });
  if (!type) throw new AppError("ERR_APPOINTMENT_TYPE_NOT_FOUND", 404);
  const patch: any = {};
  const has = (k: string) => data[k] !== undefined;
  if (has("name")) {
    patch.name = clean(data.name, 80);
    if (!patch.name)
      throw new AppError("ERR_APPOINTMENT_TYPE_NAME_REQUIRED", 400);
  }
  if (has("isActive")) patch.isActive = !!data.isActive;
  if (has("durationMinutes"))
    patch.durationMinutes = intIn(
      data.durationMinutes,
      15,
      480,
      type.durationMinutes
    );
  if (has("hours")) patch.hours = sanitizeHours(data.hours);
  if (has("minNoticeMinutes"))
    patch.minNoticeMinutes = intIn(
      data.minNoticeMinutes,
      0,
      7 * 1440,
      type.minNoticeMinutes
    );
  if (has("maxDaysAhead"))
    patch.maxDaysAhead = intIn(data.maxDaysAhead, 1, 120, type.maxDaysAhead);
  if (has("location")) patch.location = clean(data.location, 200) || null;
  if (has("instructions"))
    patch.instructions = clean(data.instructions, 2000) || null;
  if (has("reminderTemplateName"))
    patch.reminderTemplateName = clean(data.reminderTemplateName, 120) || null;
  if (has("reminderTemplateLanguage"))
    patch.reminderTemplateLanguage =
      clean(data.reminderTemplateLanguage, 20) || "pt_BR";
  if (has("reminderTemplateParams"))
    patch.reminderTemplateParams = (
      Array.isArray(data.reminderTemplateParams)
        ? data.reminderTemplateParams
        : []
    )
      .slice(0, 10)
      .map((p: any) => clean(p, 200));
  if (type.key === "service") {
    const config = { ...(type.config || {}) };
    if (has("apiUrl")) {
      const url = clean(data.apiUrl, 300);
      if (url && !/^https?:\/\//i.test(url))
        throw new AppError("ERR_APPOINTMENT_API_URL_INVALID", 400);
      config.apiUrl = url || null;
    }
    if (has("apiToken") && data.apiToken !== "")
      config.apiToken = clean(data.apiToken, 500) || null;
    if (data.clearApiToken) config.apiToken = null;
    if (has("notifyNumber"))
      config.notifyNumber =
        String(data.notifyNumber || "")
          .replace(/\D/g, "")
          .slice(0, 15) || null;
    patch.config = config;
    const willBeActive = has("isActive") ? !!data.isActive : type.isActive;
    if (willBeActive && !config.apiUrl)
      throw new AppError("ERR_APPOINTMENT_API_REQUIRED", 400);
  }
  await type.update(patch);
  emit(companyId, "settings", { typeId: id });
  return serializeType(type);
}

export async function saveResource(
  companyId: number,
  id: number | null,
  data: any
) {
  const name = clean(data.name, 120);
  if (!name) throw new AppError("ERR_APPOINTMENT_CAR_NAME_REQUIRED", 400);
  const values = {
    name,
    plate: clean(data.plate, 20).toUpperCase() || null,
    notes: clean(data.notes, 300) || null,
    isActive: data.isActive === undefined ? true : !!data.isActive
  };
  let res: AppointmentResource;
  if (id) {
    res = await AppointmentResource.findOne({ where: { id, companyId } });
    if (!res) throw new AppError("ERR_APPOINTMENT_CAR_NOT_FOUND", 404);
    await res.update(values);
  } else {
    res = await AppointmentResource.create({
      companyId,
      kind: "car",
      ...values
    } as any);
  }
  emit(companyId, "settings", { resourceId: res.id });
  return {
    id: res.id,
    name: res.name,
    plate: res.plate || "",
    notes: res.notes || "",
    isActive: res.isActive
  };
}

export async function deleteResource(companyId: number, id: number) {
  const res = await AppointmentResource.findOne({ where: { id, companyId } });
  if (!res) throw new AppError("ERR_APPOINTMENT_CAR_NOT_FOUND", 404);
  const future = await Appointment.count({
    where: {
      resourceId: id,
      status: { [Op.in]: ACTIVE_STATUSES },
      startAt: { [Op.gte]: new Date() }
    }
  });
  if (future) throw new AppError("ERR_APPOINTMENT_CAR_IN_USE", 400);
  await res.destroy();
  emit(companyId, "settings", { resourceId: id });
}

export async function resolveType(
  companyId: number,
  ref: any
): Promise<AppointmentType | null> {
  const types = await ensureTypes(companyId);
  if (!ref && ref !== 0) return null;
  const n = Number(ref);
  if (Number.isInteger(n) && n > 0) return types.find(t => t.id === n) || null;
  const s = String(ref)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
  const syn: Record<string, string[]> = {
    test_drive: [
      "test_drive",
      "test-drive",
      "test drive",
      "testdrive",
      "teste",
      "dirigir"
    ],
    visit: [
      "visit",
      "visita",
      "visita a loja",
      "visita na loja",
      "loja",
      "conversar"
    ],
    trade_in: [
      "trade_in",
      "avaliacao",
      "avaliacao de usado",
      "avaliar",
      "troca",
      "usado"
    ],
    service: ["service", "revisao", "oficina", "servico", "manutencao"]
  };
  const byKey = types.find(t => t.key === s);
  if (byKey) return byKey;
  const byName = types.find(
    t => t.name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase() === s
  );
  if (byName) return byName;
  const key = Object.keys(syn).find(k => syn[k].some(w => s.includes(w)));
  return key ? types.find(t => t.key === key) || null : null;
}

/* ------------------------------------------------------------------ */
/* Disponibilidade                                                     */
/* ------------------------------------------------------------------ */

export interface Slot {
  start: Date;
  end: Date;
  staffIds?: number[];
  carIds?: number[];
  consultants?: { id: string; name: string; whatsapp?: string }[];
}

interface AvailOpts {
  resourceId?: number | null;
  excludeId?: number | null;
  transaction?: Transaction;
  now?: Date;
}

const overlaps = (a: { startAt: Date; endAt: Date }, s: Date, e: Date) =>
  new Date(a.startAt).getTime() < e.getTime() &&
  new Date(a.endAt).getTime() > s.getTime();

function bounds(type: AppointmentType, now: Date) {
  return {
    earliest: new Date(
      now.getTime() + (Number(type.minNoticeMinutes) || 0) * 60e3
    ),
    latest: new Date(now.getTime() + (Number(type.maxDaysAhead) || 14) * 864e5)
  };
}

async function supportSlots(
  type: AppointmentType,
  date: string,
  opts: AvailOpts
): Promise<Slot[]> {
  const now = opts.now || new Date();
  const hours = type.hours?.days
    ? type.hours
    : DEFAULT_TYPES[type.key as AppointmentTypeKey].hours;
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay();
  const range = hours.days?.[String(dow)];
  if (!Array.isArray(range)) return [];
  const t = opts.transaction;
  const staff = await User.findAll({
    where: { companyId: type.companyId, isSupport: true },
    attributes: ["id"],
    transaction: t
  });
  if (!staff.length)
    throw new AppError(
      'Nenhum colaborador de apoio cadastrado (marque "Apoio" no cadastro do usuário).',
      400
    );
  const cars =
    type.key === "test_drive"
      ? await AppointmentResource.findAll({
          where: {
            companyId: type.companyId,
            kind: "car",
            isActive: true,
            ...(opts.resourceId ? { id: opts.resourceId } : {})
          },
          attributes: ["id"],
          transaction: t
        })
      : [];
  if (type.key === "test_drive" && !cars.length)
    throw new AppError(
      opts.resourceId
        ? "Carro de test-drive não encontrado."
        : "Nenhum carro de test-drive cadastrado.",
      400
    );
  const dayStart = fromLocal(date, 0);
  const dayEnd = fromLocal(date, 24 * 60);
  const busy = await Appointment.findAll({
    where: {
      companyId: type.companyId,
      status: { [Op.in]: ACTIVE_STATUSES },
      startAt: { [Op.lt]: dayEnd },
      endAt: { [Op.gt]: dayStart },
      ...(opts.excludeId ? { id: { [Op.ne]: opts.excludeId } } : {}),
      [Op.or]: [
        { staffUserId: { [Op.in]: staff.map(s => s.id) } },
        ...(cars.length
          ? [{ resourceId: { [Op.in]: cars.map(c => c.id) } }]
          : [])
      ]
    },
    attributes: ["id", "staffUserId", "resourceId", "startAt", "endAt"],
    transaction: t
  });
  const { earliest, latest } = bounds(type, now);
  const dur = Math.max(15, Number(type.durationMinutes) || 60);
  const out: Slot[] = [];
  for (let m = range[0] * 60; m + dur <= range[1] * 60; m += dur) {
    const s = fromLocal(date, m);
    const e = new Date(s.getTime() + dur * 60e3);
    if (s < earliest || s > latest) continue;
    const freeStaff = staff
      .map(u => u.id)
      .filter(id => !busy.some(b => b.staffUserId === id && overlaps(b, s, e)));
    if (!freeStaff.length) continue;
    const freeCars = cars
      .map(c => c.id)
      .filter(id => !busy.some(b => b.resourceId === id && overlaps(b, s, e)));
    if (type.key === "test_drive" && !freeCars.length) continue;
    out.push({ start: s, end: e, staffIds: freeStaff, carIds: freeCars });
  }
  return out;
}

/** Lê a agenda dos consultores técnicos no API interno (que lê o Bravos). */
export async function fetchServiceAgenda(
  type: AppointmentType,
  date: string
): Promise<
  {
    start: Date;
    end: Date;
    consultant: { id: string; name: string; whatsapp?: string };
  }[]
> {
  const url = type.config?.apiUrl;
  if (!url)
    throw new AppError(
      "A agenda da oficina não está configurada (endereço do API).",
      400
    );
  let data: any;
  try {
    const res = await axios.get(`${String(url).replace(/\/+$/, "")}/agenda`, {
      params: { data: date },
      headers: type.config?.apiToken
        ? { Authorization: `Bearer ${type.config.apiToken}` }
        : {},
      timeout: Number(process.env.APPOINTMENT_API_TIMEOUT_MS || 8000)
    });
    data = res.data;
  } catch (err: any) {
    const status = err?.response?.status;
    logger.warn(
      `[Agenda] API da oficina falhou (${status || err?.code || err?.message})`
    );
    throw new AppError(
      `A agenda da oficina não respondeu agora${status ? ` (HTTP ${status})` : ""}.`,
      502
    );
  }
  const list: any[] = Array.isArray(data)
    ? data
    : data?.horarios || data?.slots || [];
  const dur = Math.max(15, Number(type.durationMinutes) || 60);
  return list
    .map(h => {
      const start = parseLocalDateTime(h?.inicio ?? h?.start);
      if (!start) return null;
      const end =
        parseLocalDateTime(h?.fim ?? h?.end) ||
        new Date(start.getTime() + dur * 60e3);
      const c = h?.consultor || h?.ct || h?.consultant || {};
      const id = String(c.id ?? c.codigo ?? c.nome ?? c.name ?? "").trim();
      const name = String(c.nome ?? c.name ?? id).trim();
      if (!id) return null;
      const whatsapp =
        String(c.whatsapp ?? c.telefone ?? "").replace(/\D/g, "") || undefined;
      return { start, end, consultant: { id, name, whatsapp } };
    })
    .filter(Boolean) as any[];
}

async function serviceSlots(
  type: AppointmentType,
  date: string,
  opts: AvailOpts
): Promise<Slot[]> {
  const now = opts.now || new Date();
  const agenda = await fetchServiceAgenda(type, date);
  const { earliest, latest } = bounds(type, now);
  const booked = await Appointment.findAll({
    where: {
      companyId: type.companyId,
      typeId: type.id,
      status: { [Op.in]: ACTIVE_STATUSES },
      startAt: { [Op.lt]: fromLocal(date, 24 * 60) },
      endAt: { [Op.gt]: fromLocal(date, 0) },
      ...(opts.excludeId ? { id: { [Op.ne]: opts.excludeId } } : {})
    },
    attributes: ["id", "externalStaff", "startAt", "endAt"],
    transaction: opts.transaction
  });
  const byStart = new Map<number, Slot>();
  agenda.forEach(a => {
    if (a.start < earliest || a.start > latest) return;
    if (localDate(a.start) !== date) return;
    const taken = booked.some(
      b =>
        String(b.externalStaff?.id) === a.consultant.id &&
        overlaps(b, a.start, a.end)
    );
    if (taken) return;
    const k = a.start.getTime();
    const slot = byStart.get(k) || {
      start: a.start,
      end: a.end,
      consultants: []
    };
    slot.consultants.push(a.consultant);
    byStart.set(k, slot);
  });
  return Array.from(byStart.values()).sort(
    (x, y) => x.start.getTime() - y.start.getTime()
  );
}

export async function availability(
  type: AppointmentType,
  date: string,
  opts: AvailOpts = {}
): Promise<Slot[]> {
  if (!isDateStr(date)) throw new AppError("ERR_APPOINTMENT_DATE_INVALID", 400);
  if (!type.isActive)
    throw new AppError(
      `${type.name} não está disponível para agendamento.`,
      400
    );
  return type.key === "service"
    ? serviceSlots(type, date, opts)
    : supportSlots(type, date, opts);
}

/** Próximos dias com horário livre (para a IA oferecer opções). */
export async function nextAvailableDays(
  type: AppointmentType,
  fromDate: string | null,
  opts: AvailOpts & { days?: number; maxDays?: number } = {}
): Promise<{ date: string; slots: Slot[] }[]> {
  const now = opts.now || new Date();
  let date = fromDate && isDateStr(fromDate) ? fromDate : localDate(now);
  const out: { date: string; slots: Slot[] }[] = [];
  const want = opts.days || 3;
  const limit = Math.min(opts.maxDays || Number(type.maxDaysAhead) || 14, 45);
  for (let i = 0; i <= limit && out.length < want; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const slots = await availability(type, date, opts);
    if (slots.length) out.push({ date, slots });
    date = addDays(date, 1);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Agendar, remarcar, cancelar, status                                 */
/* ------------------------------------------------------------------ */

const INCLUDE = [
  { model: AppointmentType, attributes: ["id", "key", "name", "location"] },
  { model: Contact, attributes: ["id", "name", "number", "walletUserId"] },
  { model: User, as: "staff", attributes: ["id", "name"] },
  { model: AppointmentResource, attributes: ["id", "name", "plate"] },
  { model: Ticket, attributes: ["id", "uuid"] },
  { model: CrmDeal, attributes: ["id", "title"] },
  { model: AIAgent, attributes: ["id", "name"] }
];

export const serialize = (a: Appointment) => ({
  id: a.id,
  type: a.type ? { id: a.type.id, key: a.type.key, name: a.type.name } : null,
  contact: a.contact
    ? { id: a.contact.id, name: a.contact.name, number: a.contact.number }
    : null,
  staff: a.staff ? { id: a.staff.id, name: a.staff.name } : null,
  consultant: a.externalStaff
    ? { id: a.externalStaff.id, name: a.externalStaff.name }
    : null,
  car: a.resource
    ? { id: a.resource.id, name: a.resource.name, plate: a.resource.plate }
    : null,
  startAt: a.startAt,
  endAt: a.endAt,
  status: a.status,
  vehicle: a.vehicle || "",
  notes: a.notes || "",
  ticketUuid: a.ticket?.uuid || null,
  deal: a.deal ? { id: a.deal.id, title: a.deal.title } : null,
  createdByAgent: a.createdByAgent
    ? { id: a.createdByAgent.id, name: a.createdByAgent.name }
    : null,
  reminders: a.reminders || {},
  confirmedAt: a.confirmedAt,
  canceledAt: a.canceledAt,
  cancelReason: a.cancelReason || "",
  createdAt: a.createdAt
});

async function load(companyId: number, id: number) {
  const a = await Appointment.findOne({
    where: { id, companyId },
    include: INCLUDE as any
  });
  if (!a) throw new AppError("ERR_APPOINTMENT_NOT_FOUND", 404);
  return a;
}

/** Texto curto: "Test-drive (Polo Track) sáb 20/12 às 10:00". */
export function describe(a: Appointment): string {
  const what = `${a.type?.name || "Agendamento"}${a.resource ? ` (${a.resource.name})` : a.vehicle ? ` (${a.vehicle})` : ""}`;
  return `${what} ${fmtWhen(a.startAt)}`;
}

/** Aviso à equipe: apoio, consultor técnico (ou número da oficina). */
async function notifyStaff(a: Appointment, text: string) {
  try {
    const full = a.type && a.contact ? a : await load(a.companyId, a.id);
    let number: string | null = null;
    if (full.staffUserId) {
      const u = await User.findByPk(full.staffUserId, {
        attributes: ["whatsappNumber"]
      });
      number = u?.whatsappNumber || null;
    } else if (full.externalStaff?.whatsapp)
      number = full.externalStaff.whatsapp;
    if (!number && full.type?.key === "service") {
      const type = await AppointmentType.findByPk(full.typeId);
      number = type?.config?.notifyNumber || null;
    }
    if (!number) return;
    const r = await sendTeamNotice(full.companyId, "internal", number, [
      text,
      full.contact?.name || "-",
      prettyPhone(full.contact?.number)
    ]);
    if (!r.ok)
      logger.warn(
        `[Agenda] aviso à equipe não enviado (agendamento ${full.id}): ${r.error}`
      );
  } catch (err: any) {
    logger.warn(`[Agenda] aviso à equipe falhou: ${err?.message}`);
  }
}

const lockCompany = (companyId: number, t: Transaction) =>
  sequelize.query("SELECT pg_advisory_xact_lock(:k)", {
    replacements: { k: 775500000 + companyId },
    transaction: t
  });

async function nearbyText(
  type: AppointmentType,
  date: string,
  opts: AvailOpts
) {
  try {
    const slots = await availability(type, date, opts);
    return slots.length
      ? ` Livres nesse dia: ${slots
          .slice(0, 8)
          .map(s => localTime(s.start))
          .join(", ")}.`
      : " Nesse dia não há mais horários livres.";
  } catch (e) {
    return "";
  }
}

export interface BookInput {
  type: any; // id, key ou nome
  contactId: number;
  start: any; // Date ou "AAAA-MM-DD HH:mm"
  resourceId?: number | null;
  carName?: string | null;
  staffUserId?: number | null;
  consultantId?: string | null;
  vehicle?: string | null;
  notes?: string | null;
  ticketId?: number | null;
  dealId?: number | null;
  createdBy?: number | null;
  createdByAgentId?: number | null;
}

async function pickCar(companyId: number, carName?: string | null) {
  if (!carName) return null;
  const cars = await AppointmentResource.findAll({
    where: { companyId, kind: "car", isActive: true }
  });
  const n = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const q = n(carName);
  return (
    cars.find(c => n(c.name) === q) ||
    cars.find(c => n(c.name).includes(q) || q.includes(n(c.name))) ||
    null
  );
}

async function staffLoad(
  companyId: number,
  date: string,
  ids: number[],
  t?: Transaction
) {
  const rows = await Appointment.findAll({
    where: {
      companyId,
      staffUserId: { [Op.in]: ids },
      status: { [Op.in]: ACTIVE_STATUSES },
      startAt: {
        [Op.gte]: fromLocal(date, 0),
        [Op.lt]: fromLocal(date, 24 * 60)
      }
    },
    attributes: ["staffUserId"],
    transaction: t
  });
  const count = new Map<number, number>();
  rows.forEach(r =>
    count.set(r.staffUserId, (count.get(r.staffUserId) || 0) + 1)
  );
  return count;
}

export async function book(companyId: number, input: BookInput) {
  const type = await resolveType(companyId, input.type);
  if (!type) throw new AppError("Tipo de agendamento não encontrado.", 400);
  if (!type.isActive)
    throw new AppError(
      `${type.name} não está disponível para agendamento.`,
      400
    );
  const contact = await Contact.findOne({
    where: { id: input.contactId, companyId }
  });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const start = parseLocalDateTime(input.start);
  if (!start)
    throw new AppError(
      "Data/hora inválida: use AAAA-MM-DD HH:mm (Brasília).",
      400
    );
  const date = localDate(start);
  let resourceId = input.resourceId ? Number(input.resourceId) : null;
  if (!resourceId && type.key === "test_drive" && input.carName) {
    const car = await pickCar(companyId, input.carName);
    if (!car) {
      const cars = await AppointmentResource.findAll({
        where: { companyId, kind: "car", isActive: true },
        attributes: ["name"]
      });
      throw new AppError(
        `Carro "${input.carName}" não encontrado. Carros de test-drive: ${cars.map(c => c.name).join(", ") || "nenhum"}.`,
        400
      );
    }
    resourceId = car.id;
  }

  const created = await sequelize.transaction(async t => {
    await lockCompany(companyId, t);
    const slots = await availability(type, date, {
      resourceId,
      transaction: t
    });
    const slot = slots.find(s => s.start.getTime() === start.getTime());
    if (!slot) {
      throw new AppError(
        `Horário indisponível (${fmtWhen(start)}).${await nearbyText(type, date, { resourceId })}`,
        409
      );
    }
    let staffUserId: number | null = null;
    let externalStaff: any = null;
    if (type.key === "service") {
      const c =
        (input.consultantId &&
          slot.consultants.find(x => x.id === String(input.consultantId))) ||
        slot.consultants[0];
      externalStaff = c;
    } else {
      if (
        input.staffUserId &&
        slot.staffIds.includes(Number(input.staffUserId))
      )
        staffUserId = Number(input.staffUserId);
      else {
        const loadMap = await staffLoad(companyId, date, slot.staffIds, t);
        staffUserId = [...slot.staffIds].sort(
          (a, b) => (loadMap.get(a) || 0) - (loadMap.get(b) || 0) || a - b
        )[0];
      }
      if (type.key === "test_drive" && !resourceId) resourceId = slot.carIds[0];
    }
    let dealId = input.dealId || null;
    if (!dealId) {
      const deal = await CrmDeal.findOne({
        where: { companyId, contactId: contact.id, status: "open" },
        order: [["updatedAt", "DESC"]],
        attributes: ["id"],
        transaction: t
      });
      dealId = deal?.id || null;
    }
    return Appointment.create(
      {
        companyId,
        typeId: type.id,
        contactId: contact.id,
        ticketId: input.ticketId || null,
        dealId,
        staffUserId,
        resourceId: type.key === "test_drive" ? resourceId : null,
        externalStaff,
        startAt: slot.start,
        endAt: slot.end,
        status: "scheduled",
        vehicle: clean(input.vehicle, 200) || null,
        notes: clean(input.notes, 2000) || null,
        createdBy: input.createdBy || null,
        createdByAgentId: input.createdByAgentId || null,
        reminders: {}
      } as any,
      { transaction: t }
    );
  });
  const full = await load(companyId, created.id);
  logger.info(
    `[Agenda] ${describe(full)} para o contato ${contact.id} (agendamento ${full.id})`
  );
  await notifyStaff(
    full,
    `Novo agendamento: ${describe(full)}${full.externalStaff ? ` com ${full.externalStaff.name}` : ""}${full.vehicle ? ` · veículo: ${full.vehicle}` : ""}${full.createdByAgentId ? " (marcado pela IA)" : ""}`
  );
  if (full.dealId) {
    try {
      // eslint-disable-next-line global-require
      const { addNote } = require("../CrmServices/DealService");
      await addNote(
        companyId,
        input.createdBy || 0,
        full.dealId,
        `📅 Agendado: ${describe(full)}${input.createdByAgentId ? " (pela IA)" : ""}`
      );
    } catch (e) {
      // best-effort
    }
  }
  const out = serialize(full);
  emit(companyId, "create", out);
  return out;
}

export async function reschedule(
  companyId: number,
  id: number,
  data: {
    start: any;
    resourceId?: any;
    staffUserId?: any;
    consultantId?: any;
    vehicle?: any;
    notes?: any;
  },
  actor: { userId?: number | null; agentId?: number | null } = {}
) {
  const current = await load(companyId, id);
  if (!ACTIVE_STATUSES.includes(current.status))
    throw new AppError("ERR_APPOINTMENT_NOT_ACTIVE", 400);
  const type = await AppointmentType.findByPk(current.typeId);
  const start = data.start
    ? parseLocalDateTime(data.start)
    : new Date(current.startAt);
  if (!start)
    throw new AppError(
      "Data/hora inválida: use AAAA-MM-DD HH:mm (Brasília).",
      400
    );
  const date = localDate(start);
  const resourceId =
    data.resourceId !== undefined
      ? Number(data.resourceId) || null
      : current.resourceId;
  const before = describe(current);
  await sequelize.transaction(async t => {
    await lockCompany(companyId, t);
    const slots = await availability(type, date, {
      resourceId,
      excludeId: id,
      transaction: t
    });
    const slot = slots.find(s => s.start.getTime() === start.getTime());
    if (!slot)
      throw new AppError(
        `Horário indisponível (${fmtWhen(start)}).${await nearbyText(type, date, { resourceId, excludeId: id })}`,
        409
      );
    const patch: any = {
      startAt: slot.start,
      endAt: slot.end,
      status: "scheduled",
      confirmedAt: null,
      reminders: {}
    };
    if (type.key === "service") {
      const keep = slot.consultants.find(
        c => c.id === String(data.consultantId || current.externalStaff?.id)
      );
      patch.externalStaff = keep || slot.consultants[0];
    } else {
      const wanted = Number(data.staffUserId || current.staffUserId);
      patch.staffUserId = slot.staffIds.includes(wanted)
        ? wanted
        : slot.staffIds[0];
      if (type.key === "test_drive")
        patch.resourceId =
          resourceId && slot.carIds.includes(resourceId)
            ? resourceId
            : slot.carIds[0];
    }
    if (data.vehicle !== undefined)
      patch.vehicle = clean(data.vehicle, 200) || null;
    if (data.notes !== undefined) patch.notes = clean(data.notes, 2000) || null;
    await Appointment.update(patch, { where: { id }, transaction: t });
  });
  const full = await load(companyId, id);
  await notifyStaff(
    full,
    `Agendamento remarcado: ${before} → ${fmtWhen(full.startAt)}${actor.agentId ? " (pela IA)" : ""}`
  );
  const out = serialize(full);
  emit(companyId, "update", out);
  return out;
}

export async function cancel(
  companyId: number,
  id: number,
  reason: string,
  actor: {
    userId?: number | null;
    agentId?: number | null;
    byClient?: boolean;
  } = {}
) {
  const a = await load(companyId, id);
  if (!ACTIVE_STATUSES.includes(a.status))
    throw new AppError("ERR_APPOINTMENT_NOT_ACTIVE", 400);
  await a.update({
    status: "canceled",
    canceledAt: new Date(),
    cancelReason: clean(reason, 300) || null
  });
  await notifyStaff(
    a,
    `Agendamento CANCELADO${actor.byClient ? " pelo cliente" : actor.agentId ? " pela IA" : ""}: ${describe(a)}${reason ? ` · motivo: ${clean(reason, 120)}` : ""}`
  );
  const out = serialize(await load(companyId, id));
  emit(companyId, "update", out);
  return out;
}

/** Tarefa para remarcar quem não compareceu (da IA, se as tarefas da IA estiverem ligadas). */
async function noShowFollowUp(a: Appointment) {
  try {
    // eslint-disable-next-line global-require
    const {
      agentTasksEnabled
    } = require("../FollowUpServices/FollowUpService");
    // eslint-disable-next-line global-require
    const { createTask } = require("../CrmServices/TaskService");
    const title = `Remarcar ${a.type?.name || "agendamento"} — cliente não compareceu (${fmtWhen(a.startAt)})`;
    const base = {
      title,
      description: "Cliente não compareceu. Entrar em contato para remarcar.",
      dueAt: new Date(Date.now() + 5 * 60e3),
      contactId: a.contactId,
      dealId: a.dealId || null,
      ticketId: a.ticketId || null
    };
    if (await agentTasksEnabled(a.companyId)) {
      const rule = await FollowUpRule.findOne({
        where: { companyId: a.companyId, trigger: "agent_task", isActive: true }
      });
      const agentId = a.createdByAgentId || rule?.agentId;
      if (agentId) {
        await createTask(a.companyId, null, {
          ...base,
          createdByAgentId: agentId,
          assigneeAgentId: agentId
        });
        return;
      }
    }
    const contact = await Contact.findByPk(a.contactId);
    const owner = contact ? await getOwner(contact) : null;
    await createTask(a.companyId, null, {
      ...base,
      assigneeId: owner?.id || a.staffUserId || null
    });
  } catch (err: any) {
    logger.warn(
      `[Agenda] tarefa de não comparecimento falhou: ${err?.message}`
    );
  }
}

export async function setStatus(companyId: number, id: number, status: string) {
  if (!STATUSES.includes(status) || status === "canceled")
    throw new AppError("ERR_APPOINTMENT_STATUS_INVALID", 400);
  const a = await load(companyId, id);
  if (a.status === "canceled")
    throw new AppError("ERR_APPOINTMENT_NOT_ACTIVE", 400);
  const patch: any = { status };
  if (status === "confirmed") patch.confirmedAt = new Date();
  if (status === "done") patch.attendedAt = new Date();
  if (status === "no_show") patch.noShowAt = new Date();
  const wasNoShow = a.status === "no_show";
  await a.update(patch);
  if (status === "no_show" && !wasNoShow) await noShowFollowUp(a);
  const out = serialize(await load(companyId, id));
  emit(companyId, "update", out);
  return out;
}

export async function list(
  companyId: number,
  q: {
    from?: any;
    to?: any;
    typeId?: any;
    status?: any;
    staffUserId?: any;
    contactId?: any;
  },
  access?: Access
) {
  const where: any = {
    companyId,
    [Op.and]: asWhere(
      access
        ? byPersonSql(access, `"Appointment"`, ["staffUserId", "createdBy"])
        : null
    )
  };
  const from = isDateStr(q.from)
    ? fromLocal(q.from, 0)
    : fromLocal(localDate(new Date()), 0);
  const to = isDateStr(q.to)
    ? fromLocal(q.to, 24 * 60)
    : new Date(from.getTime() + 7 * 864e5);
  where.startAt = { [Op.gte]: from, [Op.lt]: to };
  if (q.typeId) where.typeId = Number(q.typeId);
  if (q.staffUserId) where.staffUserId = Number(q.staffUserId);
  if (q.contactId) where.contactId = Number(q.contactId);
  if (q.status === "active") where.status = { [Op.in]: ACTIVE_STATUSES };
  else if (q.status && STATUSES.includes(String(q.status)))
    where.status = String(q.status);
  const rows = await Appointment.findAll({
    where,
    include: INCLUDE as any,
    order: [["startAt", "ASC"]],
    limit: 500
  });
  return rows.map(serialize);
}

export async function upcomingForContact(companyId: number, contactId: number) {
  const rows = await Appointment.findAll({
    where: {
      companyId,
      contactId,
      status: { [Op.in]: ACTIVE_STATUSES },
      endAt: { [Op.gte]: new Date(Date.now() - 2 * 3600e3) }
    },
    include: INCLUDE as any,
    order: [["startAt", "ASC"]],
    limit: 10
  });
  return rows;
}

/* ------------------------------------------------------------------ */
/* Lembretes                                                           */
/* ------------------------------------------------------------------ */

function vars(a: Appointment) {
  const name = String(a.contact?.name || "").trim();
  const l = local(a.startAt);
  return {
    nome: name,
    primeiro_nome: name.split(/\s+/)[0] || name,
    tipo: a.type?.name || "agendamento",
    data: `${String(l.getUTCDate()).padStart(2, "0")}/${String(l.getUTCMonth() + 1).padStart(2, "0")}`,
    dia_semana: DAYS_LONG[l.getUTCDay()],
    hora: localTime(a.startAt),
    carro: a.resource?.name || a.vehicle || "",
    local: a.type?.location || "",
    consultor: a.externalStaff?.name || a.staff?.name || ""
  };
}

const render = (s: string, v: Record<string, string>) =>
  String(s ?? "")
    .replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m))
    .trim() || "-";

async function connFor(a: Appointment): Promise<Whatsapp | null> {
  // eslint-disable-next-line global-require
  const { resolveConnection } = require("../FlowServices/FlowEngine");
  if (a.ticketId) {
    const t = await Ticket.findByPk(a.ticketId, { attributes: ["whatsappId"] });
    if (t?.whatsappId) {
      const w = await Whatsapp.findByPk(t.whatsappId);
      if (w) return w;
    }
  }
  return resolveConnection(a.companyId, null);
}

/** Envia o lembrete ao cliente (template; sem template, texto dentro das 24h). */
async function sendClientReminder(a: Appointment, kind: "eve" | "soon") {
  const type = await AppointmentType.findByPk(a.typeId);
  const contact = await Contact.findByPk(a.contactId);
  const conn = await connFor(a);
  if (!type || !contact || !conn) return { ok: false, reason: "sem conexão" };
  const v = vars(a);
  // eslint-disable-next-line global-require
  const FE = require("../FlowServices/FlowEngine");
  if (type.reminderTemplateName && conn.channel === "whatsapp_oficial") {
    const params = (type.reminderTemplateParams || []).map(p => render(p, v));
    const out = await FE.deliverTemplate(
      a.companyId,
      contact,
      conn,
      type.reminderTemplateName,
      type.reminderTemplateLanguage || "pt_BR",
      params,
      `appt-${a.id}-${kind}`
    );
    return { ok: true, kind: "template", wamid: out.wamid };
  }
  if (!(await FE.insideMetaWindow(contact, conn)))
    return { ok: false, reason: "fora da janela de 24h e sem template" };
  const when = kind === "eve" ? `amanhã (${v.dia_semana}, ${v.data})` : "hoje";
  const body = `Oi ${v.primeiro_nome}! Lembrete: ${v.tipo}${v.carro ? ` (${v.carro})` : ""} ${when} às ${v.hora}${v.local ? ` — ${v.local}` : ""}. Responda CONFIRMAR, REMARCAR ou CANCELAR.`;
  // eslint-disable-next-line global-require
  const FindOrCreateTicketService =
    require("../TicketServices/FindOrCreateTicketService").default;
  // eslint-disable-next-line global-require
  const SendWhatsAppMessage =
    require("../WbotServices/SendWhatsAppMessage").default;
  const { ticket } = await FindOrCreateTicketService(
    contact,
    conn.id,
    a.companyId,
    { incrementUnread: false }
  );
  const full = await Ticket.findByPk(ticket.id, {
    include: ["contact", "whatsapp"]
  });
  const sent: any = await SendWhatsAppMessage({ body, ticket: full || ticket });
  return { ok: true, kind: "text", wamid: sent?.key?.id || null };
}

let ticking = false;

/** Worker (1 min): lembrete da véspera (18h) e 2h antes; aviso à equipe 2h antes. */
export async function processReminders(now = new Date()): Promise<number> {
  if (ticking) return 0;
  ticking = true;
  let n = 0;
  try {
    const rows = await Appointment.findAll({
      where: {
        status: { [Op.in]: ACTIVE_STATUSES },
        startAt: {
          [Op.gt]: now,
          [Op.lte]: new Date(now.getTime() + 30 * 3600e3)
        }
      },
      include: INCLUDE as any,
      order: [["startAt", "ASC"]],
      limit: 200
    });
    // eslint-disable-next-line no-restricted-syntax
    for (const a of rows) {
      const r = { ...(a.reminders || {}) };
      const start = new Date(a.startAt);
      const eveAt = fromLocal(addDays(localDate(start), -1), 18 * 60);
      const soonAt = new Date(start.getTime() - 2 * 3600e3);
      const created = new Date(a.createdAt).getTime();
      let changed = false;
      const run = async (kind: "eve" | "soon") => {
        try {
          const res: any = await sendClientReminder(a, kind);
          r[kind] = { at: new Date().toISOString(), ...res };
        } catch (err: any) {
          r[kind] = {
            at: new Date().toISOString(),
            ok: false,
            reason: err?.message || "erro"
          };
          logger.warn(
            `[Agenda] lembrete ${kind} do agendamento ${a.id} falhou: ${err?.message}`
          );
        }
        changed = true;
        n += 1;
      };
      // eslint-disable-next-line no-await-in-loop
      if (!r.eve && now >= eveAt && now < soonAt && created < eveAt.getTime())
        await run("eve");
      // eslint-disable-next-line no-await-in-loop
      if (!r.soon && now >= soonAt && created < soonAt.getTime() - 30 * 60e3)
        await run("soon");
      if (!r.staff && now >= soonAt) {
        // eslint-disable-next-line no-await-in-loop
        await notifyStaff(
          a,
          `Em breve: ${describe(a)}${a.status === "confirmed" ? " (cliente CONFIRMOU)" : ""}${a.externalStaff ? ` com ${a.externalStaff.name}` : ""}`
        );
        r.staff = { at: new Date().toISOString() };
        changed = true;
      }
      // eslint-disable-next-line no-await-in-loop
      if (changed)
        await Appointment.update({ reminders: r } as any, {
          where: { id: a.id }
        });
    }
  } finally {
    ticking = false;
  }
  return n;
}

/* ------------------------------------------------------------------ */
/* Respostas ao lembrete (Confirmar / Remarcar / Cancelar)             */
/* ------------------------------------------------------------------ */

const normText = (s: any) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const CONFIRM = [
  "confirmar",
  "confirmo",
  "confirmado",
  "sim confirmo",
  "confirmar presenca",
  "ok confirmo",
  "vou sim",
  "estarei la"
];
const CANCEL = [
  "cancelar",
  "cancela",
  "desmarcar",
  "cancelar agendamento",
  "nao vou",
  "nao vou poder"
];
const RESCHEDULE = [
  "remarcar",
  "reagendar",
  "mudar horario",
  "trocar horario",
  "mudar o horario",
  "outro horario"
];

/**
 * Resposta do cliente ao lembrete. Confirmar e Cancelar são resolvidos aqui
 * (a mensagem é consumida). Remarcar avisa a equipe e segue para a IA/atendente.
 */
export async function handleAppointmentReply(message: any): Promise<boolean> {
  try {
    if (!message || message.fromMe) return false;
    const text = normText(message.body);
    if (!text || text.length > 40) return false;
    const action = CONFIRM.includes(text)
      ? "confirm"
      : CANCEL.includes(text)
        ? "cancel"
        : RESCHEDULE.includes(text)
          ? "reschedule"
          : null;
    if (!action) return false;
    const contactId = message.contactId || message.ticket?.contactId;
    if (!contactId) return false;
    const recent = Date.now() - 36 * 3600e3;
    const rows = await upcomingForContact(message.companyId, contactId);
    const appt = rows.find(a => {
      const r = a.reminders || {};
      const at = Math.max(
        r.eve?.ok ? Date.parse(r.eve.at) : 0,
        r.soon?.ok ? Date.parse(r.soon.at) : 0
      );
      return at >= recent;
    });
    if (!appt) return false;
    const reply = async (body: string) => {
      try {
        const ticket = message.ticket?.id
          ? await Ticket.findByPk(message.ticket.id, {
              include: ["contact", "whatsapp"]
            })
          : null;
        // eslint-disable-next-line global-require
        const SendWhatsAppMessage =
          require("../WbotServices/SendWhatsAppMessage").default;
        if (ticket) await SendWhatsAppMessage({ body, ticket });
      } catch (err: any) {
        logger.warn(
          `[Agenda] resposta ao cliente não enviada: ${err?.message}`
        );
      }
    };
    if (action === "confirm") {
      await setStatus(message.companyId, appt.id, "confirmed");
      await reply(
        `Confirmado! Te esperamos ${fmtWhen(appt.startAt)}${appt.type?.location ? ` — ${appt.type.location}` : ""}. 😊`
      );
      return true;
    }
    if (action === "cancel") {
      await cancel(
        message.companyId,
        appt.id,
        "cliente cancelou pelo lembrete",
        { byClient: true }
      );
      await reply(
        `Tudo bem, cancelei seu ${appt.type?.name || "agendamento"} de ${fmtWhen(appt.startAt)}. Se quiser marcar outro horário, é só chamar por aqui.`
      );
      return true;
    }
    await notifyStaff(appt, `Cliente pediu para REMARCAR: ${describe(appt)}`);
    return false;
  } catch (err: any) {
    logger.warn(`[Agenda] resposta ao lembrete: ${err?.message}`);
    return false;
  }
}

export async function contactAppointments(
  companyId: number,
  contactId: number
) {
  const rows = await Appointment.findAll({
    where: { companyId, contactId },
    include: INCLUDE as any,
    order: [["startAt", "DESC"]],
    limit: 10
  });
  return rows.map(serialize);
}

/** Teste da conexão com o API da oficina (tela de configuração). */
export async function testServiceApi(companyId: number) {
  const type = await resolveType(companyId, "service");
  if (!type) throw new AppError("ERR_APPOINTMENT_TYPE_NOT_FOUND", 404);
  const date = addDays(localDate(new Date()), 1);
  const agenda = await fetchServiceAgenda(type, date);
  return {
    date,
    count: agenda.length,
    sample: agenda
      .slice(0, 5)
      .map(a => ({ start: a.start, consultant: a.consultant.name }))
  };
}

export { addDays, fromLocal };
