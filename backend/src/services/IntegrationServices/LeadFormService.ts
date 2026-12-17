import crypto from "crypto";
import { Op, QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import LeadForm from "../../models/LeadForm";
import LeadFormSubmission from "../../models/LeadFormSubmission";
import Contact from "../../models/Contact";
import Flow from "../../models/Flow";
import { logger } from "../../utils/logger";
import { norm } from "../FlowServices/flowRuntime";

/**
 * Formulários de sites e landing pages (17/12/2026, validado com o Ryan).
 *
 * O site envia para POST /public/forms/<chave pública>. Cada envio válido
 * cria/acha o contato pelo telefone e dispara o evento do formulário nos
 * fluxos (gatilho "Evento da API"). O resto (negócio, distribuição, boas-
 * vindas) fica a cargo do fluxo. Todos os campos recebidos e as UTMs ficam
 * disponíveis no fluxo como {evento.campo}.
 */

export const DEFAULT_FIELD_MAP: Record<string, string[]> = {
  telefone: [
    "telefone",
    "phone",
    "whatsapp",
    "celular",
    "fone",
    "tel",
    "mobile_phone",
    "personal_phone",
    "mobile"
  ],
  nome: ["nome", "name", "full_name", "nome_completo", "first_name"],
  email: ["email", "e-mail", "e_mail", "mail"]
};

const HONEYPOT = "_hp";
const RESERVED = new Set([HONEYPOT, "_redirect", "_src"]);
const MAX_FIELDS = 60;
const MAX_VALUE = 1000;
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid"
];

const slug = (s: string) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);

const newKey = () => `f_${crypto.randomBytes(12).toString("hex")}`;

/* ------------------------------------------------------------------ */
/* Cadastro                                                            */
/* ------------------------------------------------------------------ */

const cleanOrigins = (raw: any): string[] => {
  const list = Array.isArray(raw)
    ? raw
    : String(raw || "")
        .split(/[\s,;]+/)
        .filter(Boolean);
  const out = new Set<string>();
  list.slice(0, 30).forEach((item: any) => {
    let v = String(item || "")
      .trim()
      .toLowerCase();
    if (!v) return;
    if (!/^https?:\/\//.test(v)) v = `https://${v}`;
    try {
      const u = new URL(v);
      out.add(`${u.protocol}//${u.host}`);
    } catch {
      throw new AppError("ERR_LEAD_FORM_ORIGIN_INVALID", 400);
    }
  });
  return Array.from(out);
};

const cleanFieldMap = (raw: any): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  Object.keys(DEFAULT_FIELD_MAP).forEach(target => {
    const given = raw?.[target];
    const list = (
      Array.isArray(given) ? given : String(given || "").split(/[\s,;]+/)
    )
      .map((v: any) =>
        String(v || "")
          .trim()
          .toLowerCase()
          .slice(0, 60)
      )
      .filter(Boolean)
      .slice(0, 20);
    out[target] = list.length
      ? Array.from(new Set(list))
      : DEFAULT_FIELD_MAP[target];
  });
  return out;
};

const cleanEvent = (raw: any, name: string): string => {
  const ev = String(raw || "").trim() || `formulario_${slug(name) || "site"}`;
  if (!/^[a-z0-9_.-]{2,60}$/i.test(ev))
    throw new AppError("ERR_LEAD_FORM_EVENT_INVALID", 400);
  return ev;
};

const cleanRedirect = (raw: any): string | null => {
  const v = String(raw || "").trim();
  if (!v) return null;
  if (!/^https?:\/\/[^\s]+$/i.test(v) || v.length > 500) {
    throw new AppError("ERR_LEAD_FORM_REDIRECT_INVALID", 400);
  }
  return v;
};

/* ------------------------------------------------------------------ */
/* Construtor: campos, aparência e fluxo de destino (17/12/2026)       */
/* ------------------------------------------------------------------ */

export const FIELD_TYPES = [
  "text",
  "email",
  "tel",
  "textarea",
  "select",
  "checkbox"
];
const FIXED_FIELDS = ["nome", "telefone"];
const MAX_BUILDER_FIELDS = 20;

const DEFAULT_APPEARANCE = {
  title: "Fale com a gente",
  subtitle: "Preencha e respondemos pelo WhatsApp.",
  buttonText: "Enviar",
  color: "#2563EB",
  radius: 12,
  theme: "light",
  successMessage:
    "Recebemos seus dados! Em breve falamos com você pelo WhatsApp."
};

export const defaultConfig = () => ({
  fields: [
    {
      name: "nome",
      type: "text",
      label: "Nome",
      required: true,
      placeholder: "Seu nome"
    },
    {
      name: "telefone",
      type: "tel",
      label: "WhatsApp",
      required: true,
      placeholder: "(16) 99999-9999"
    }
  ],
  appearance: { ...DEFAULT_APPEARANCE },
  flowId: null as number | null
});

const txt = (v: any, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, max);

const cleanFields = (raw: any) => {
  const list = Array.isArray(raw) ? raw.slice(0, MAX_BUILDER_FIELDS) : [];
  const used = new Set<string>();
  const out: any[] = [];
  list.forEach((f: any) => {
    const type = FIELD_TYPES.includes(f?.type) ? f.type : "text";
    const label = txt(f?.label, 80);
    let name = slug(f?.name || label) || "campo";
    if (RESERVED.has(name) || name.startsWith("utm_")) name = `campo_${name}`;
    let unique = name;
    let i = 2;
    while (used.has(unique)) unique = `${name}_${i++}`;
    used.add(unique);
    const field: any = {
      name: unique,
      type,
      label: label || unique,
      required: !!f?.required,
      placeholder: txt(f?.placeholder, 80)
    };
    if (type === "select") {
      const opts = (
        Array.isArray(f?.options)
          ? f.options
          : String(f?.options || "").split(/\n/)
      )
        .map((o: any) => txt(o, 80))
        .filter(Boolean);
      field.options = Array.from(new Set(opts)).slice(0, 40);
    }
    out.push(field);
  });
  // nome e telefone sempre existem; telefone sempre obrigatório
  FIXED_FIELDS.forEach(name => {
    if (!out.some(f => f.name === name)) {
      out.unshift(defaultConfig().fields.find(f => f.name === name));
    }
  });
  const phone = out.find(f => f.name === "telefone");
  phone.type = "tel";
  phone.required = true;
  return out;
};

const cleanAppearance = (raw: any) => {
  const a = { ...DEFAULT_APPEARANCE };
  if (!raw || typeof raw !== "object") return a;
  if (raw.title !== undefined) a.title = txt(raw.title, 80);
  if (raw.subtitle !== undefined) a.subtitle = txt(raw.subtitle, 200);
  if (raw.buttonText !== undefined)
    a.buttonText = txt(raw.buttonText, 40) || DEFAULT_APPEARANCE.buttonText;
  if (/^#[0-9a-f]{6}$/i.test(String(raw.color || "")))
    a.color = String(raw.color);
  if ([0, 6, 12, 20].includes(Number(raw.radius)))
    a.radius = Number(raw.radius);
  if (["light", "dark"].includes(raw.theme)) a.theme = raw.theme;
  if (raw.successMessage !== undefined)
    a.successMessage =
      txt(raw.successMessage, 300) || DEFAULT_APPEARANCE.successMessage;
  return a;
};

const cleanConfig = (raw: any, previous?: any) => {
  const base =
    previous && typeof previous === "object" ? previous : defaultConfig();
  const src = raw && typeof raw === "object" ? raw : {};
  const flowIdRaw = src.flowId !== undefined ? src.flowId : base.flowId;
  const flowId = Number(flowIdRaw);
  return {
    fields: cleanFields(src.fields !== undefined ? src.fields : base.fields),
    appearance: cleanAppearance(
      src.appearance !== undefined ? src.appearance : base.appearance
    ),
    flowId: Number.isInteger(flowId) && flowId > 0 ? flowId : null
  };
};

const triggerEventOf = (flow: Flow): string => {
  const published = norm((flow as any).triggerConfig?.eventKey);
  const draftNode = ((flow as any).graph?.nodes || []).find(
    (n: any) => n?.type === "trigger_api"
  );
  return String(draftNode?.data?.eventKey || published || "").trim();
};

const hasApiTrigger = (flow: Flow) =>
  (flow as any).triggerType === "api" ||
  ((flow as any).graph?.nodes || []).some(
    (n: any) => n?.type === "trigger_api"
  );

/** Fluxos que podem receber os leads (gatilho "Evento da API"). */
export const listFlowOptions = async (companyId: number) => {
  const flows = await Flow.findAll({
    where: { companyId },
    attributes: [
      "id",
      "name",
      "isActive",
      "publishedVersionId",
      "triggerType",
      "triggerConfig",
      "graph"
    ],
    order: [["name", "ASC"]]
  });
  return flows.filter(hasApiTrigger).map(f => ({
    id: f.id,
    name: f.name,
    eventKey: triggerEventOf(f),
    isActive: !!f.isActive,
    published: !!(f as any).publishedVersionId
  }));
};

/** Cria um fluxo novo já com o gatilho "Evento da API" do formulário. */
export const createFlowForForm = async (
  companyId: number,
  userId: number,
  body: any
) => {
  const formName = txt(body?.formName, 70) || "Formulário";
  const eventKey = cleanEvent(body?.eventKey, formName);
  // eslint-disable-next-line global-require
  const FS = require("../FlowServices/FlowService");
  const flow = await FS.createFlow(companyId, userId, {
    name: `Formulário: ${formName}`
  });
  await FS.updateFlow(companyId, userId, flow.id, {
    graph: {
      nodes: [
        {
          id: "gatilho",
          type: "trigger_api",
          position: { x: 0, y: 0 },
          data: { eventKey }
        }
      ],
      edges: []
    }
  });
  return {
    id: flow.id,
    name: flow.name,
    eventKey,
    isActive: false,
    published: false
  };
};

const flowEventFor = async (companyId: number, flowId: number | null) => {
  if (!flowId) return null;
  const flow = await Flow.findOne({ where: { id: flowId, companyId } });
  if (!flow) throw new AppError("ERR_LEAD_FORM_FLOW_NOT_FOUND", 404);
  if (!hasApiTrigger(flow))
    throw new AppError("ERR_LEAD_FORM_FLOW_NO_TRIGGER", 400);
  const ev = triggerEventOf(flow);
  if (!ev) throw new AppError("ERR_LEAD_FORM_FLOW_NO_EVENT", 400);
  return ev;
};

/** Configuração pública usada pelo script do site (sem dados internos). */
export const embedConfig = (form: LeadForm, endpoint: string) => {
  const cfg = form.config ? cleanConfig(form.config) : defaultConfig();
  return {
    endpoint,
    fields: cfg.fields,
    appearance: cfg.appearance,
    redirectUrl: form.redirectUrl || null
  };
};

export const findPublicForm = async (publicKey: string) => {
  const form = await LeadForm.findOne({
    where: { publicKey: String(publicKey || "") }
  });
  return form && form.isActive ? form : null;
};

/** Fluxos ativos com gatilho "Evento da API" por evento (minúsculo). */
const activeFlowsByEvent = async (companyId: number) => {
  const flows = await Flow.findAll({
    where: {
      companyId,
      isActive: true,
      triggerType: "api",
      publishedVersionId: { [Op.ne]: null }
    },
    attributes: ["id", "name", "triggerConfig"]
  });
  const map: Record<string, { id: number; name: string }[]> = {};
  flows.forEach(f => {
    const key = norm((f as any).triggerConfig?.eventKey);
    if (!key) return;
    (map[key] = map[key] || []).push({ id: f.id, name: f.name });
  });
  return map;
};

const serialize = (f: LeadForm, flows: Record<string, any[]> = {}) => ({
  id: f.id,
  config: f.config ? cleanConfig(f.config) : defaultConfig(),
  name: f.name,
  publicKey: f.publicKey,
  eventKey: f.eventKey,
  allowedOrigins: f.allowedOrigins || [],
  fieldMap: f.fieldMap || DEFAULT_FIELD_MAP,
  redirectUrl: f.redirectUrl,
  isActive: f.isActive,
  submissionsCount: f.submissionsCount,
  lastSubmissionAt: f.lastSubmissionAt,
  createdAt: f.createdAt,
  flows: flows[norm(f.eventKey)] || []
});

export const listLeadForms = async (companyId: number) => {
  const [forms, flows] = await Promise.all([
    LeadForm.findAll({ where: { companyId }, order: [["name", "ASC"]] }),
    activeFlowsByEvent(companyId)
  ]);
  return forms.map(f => serialize(f, flows));
};

const findOwn = async (companyId: number, id: number) => {
  const form = await LeadForm.findOne({ where: { id, companyId } });
  if (!form) throw new AppError("ERR_LEAD_FORM_NOT_FOUND", 404);
  return form;
};

export const createLeadForm = async (companyId: number, body: any) => {
  const name = String(body?.name || "")
    .trim()
    .slice(0, 80);
  if (!name) throw new AppError("ERR_LEAD_FORM_NAME_REQUIRED", 400);
  const config = cleanConfig(body?.config);
  const flowEvent = await flowEventFor(companyId, config.flowId);
  const form = await LeadForm.create({
    companyId,
    name,
    publicKey: newKey(),
    config,
    eventKey: flowEvent || cleanEvent(body?.eventKey, name),
    allowedOrigins: cleanOrigins(body?.allowedOrigins),
    fieldMap: cleanFieldMap(body?.fieldMap),
    redirectUrl: cleanRedirect(body?.redirectUrl),
    isActive: body?.isActive === undefined ? true : !!body.isActive
  } as any);
  return serialize(form, await activeFlowsByEvent(companyId));
};

export const updateLeadForm = async (
  companyId: number,
  id: number,
  body: any
) => {
  const form = await findOwn(companyId, id);
  const patch: any = {};
  if (body?.name !== undefined) {
    patch.name = String(body.name || "")
      .trim()
      .slice(0, 80);
    if (!patch.name) throw new AppError("ERR_LEAD_FORM_NAME_REQUIRED", 400);
  }
  if (body?.eventKey !== undefined)
    patch.eventKey = cleanEvent(body.eventKey, patch.name || form.name);
  if (body?.config !== undefined) {
    patch.config = cleanConfig(body.config, form.config || undefined);
    // o fluxo escolhido manda no evento
    const flowEvent = await flowEventFor(companyId, patch.config.flowId);
    if (flowEvent) patch.eventKey = flowEvent;
  }
  if (body?.allowedOrigins !== undefined)
    patch.allowedOrigins = cleanOrigins(body.allowedOrigins);
  if (body?.fieldMap !== undefined)
    patch.fieldMap = cleanFieldMap(body.fieldMap);
  if (body?.redirectUrl !== undefined)
    patch.redirectUrl = cleanRedirect(body.redirectUrl);
  if (body?.isActive !== undefined) patch.isActive = !!body.isActive;
  await form.update(patch);
  return serialize(form, await activeFlowsByEvent(companyId));
};

export const regenerateLeadFormKey = async (companyId: number, id: number) => {
  const form = await findOwn(companyId, id);
  await form.update({ publicKey: newKey() });
  return serialize(form, await activeFlowsByEvent(companyId));
};

export const deleteLeadForm = async (companyId: number, id: number) => {
  const form = await findOwn(companyId, id);
  await form.destroy();
};

export const listSubmissions = async (companyId: number, id: number) => {
  await findOwn(companyId, id);
  const rows = await LeadFormSubmission.findAll({
    where: { companyId, formId: id },
    include: [{ model: Contact, attributes: ["id", "name", "number"] }],
    order: [["createdAt", "DESC"]],
    limit: 50
  });
  return rows.map(r => ({
    id: r.id,
    status: r.status,
    error: r.error,
    payload: r.payload,
    origin: r.origin,
    flowsStarted: r.flowsStarted,
    createdAt: r.createdAt,
    contact: r.contact
      ? { id: r.contact.id, name: r.contact.name, number: r.contact.number }
      : null
  }));
};

/** Eventos de formulários (sugestões no gatilho do fluxo). */
export const listFormEvents = async (companyId: number) => {
  const rows: any[] = await sequelize.query(
    `SELECT DISTINCT "eventKey", name FROM "LeadForms" WHERE "companyId" = :companyId ORDER BY name`,
    { replacements: { companyId }, type: QueryTypes.SELECT }
  );
  return rows.map(r => ({ eventKey: r.eventKey, form: r.name }));
};

/* ------------------------------------------------------------------ */
/* Recebimento público                                                 */
/* ------------------------------------------------------------------ */

/** Achata { fields: { nome: { value } } } em { "fields.nome.value": ... } */
const flatten = (obj: any, prefix = "", out: Record<string, string> = {}) => {
  if (obj === null || obj === undefined) return out;
  if (typeof obj !== "object") {
    if (prefix) out[prefix] = String(obj).slice(0, MAX_VALUE);
    return out;
  }
  if (Array.isArray(obj)) {
    if (obj.every(v => v === null || typeof v !== "object")) {
      if (prefix)
        out[prefix] = obj
          .map(v => String(v ?? ""))
          .join(", ")
          .slice(0, MAX_VALUE);
      return out;
    }
    obj.forEach((v, i) =>
      flatten(v, prefix ? `${prefix}.${i}` : String(i), out)
    );
    return out;
  }
  Object.keys(obj).forEach(k => {
    if (Object.keys(out).length >= MAX_FIELDS) return;
    flatten(obj[k], prefix ? `${prefix}.${k}` : k, out);
  });
  return out;
};

// Nome "limpo" de um campo achatado: "fields.Telefone.value" -> "telefone"
const leaf = (key: string) => {
  const parts = key.toLowerCase().split(".");
  const last = parts[parts.length - 1];
  if (["value", "valor"].includes(last) && parts.length > 1)
    return parts[parts.length - 2];
  return last;
};

const pick = (fields: Record<string, string>, aliases: string[]) => {
  const wanted = aliases.map(a => a.toLowerCase());
  const key = Object.keys(fields).find(
    k => wanted.includes(k.toLowerCase()) || wanted.includes(leaf(k))
  );
  return key ? String(fields[key]).trim() : "";
};

const normalizePhone = (raw: string): string | null => {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length >= 11) digits = digits.slice(1);
  if (
    !digits.startsWith("55") &&
    (digits.length === 10 || digits.length === 11)
  ) {
    digits = `55${digits}`;
  }
  if (digits.length < 12 || digits.length > 15) return null;
  return digits;
};

const originHost = (origin?: string | null): string | null => {
  if (!origin) return null;
  try {
    const u = new URL(origin);
    return `${u.protocol}//${u.host}`.toLowerCase();
  } catch {
    return null;
  }
};

// Limite simples por IP + formulário (proteção contra robôs).
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 20;
const hits = new Map<string, number[]>();
const rateLimited = (key: string): boolean => {
  const now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < RATE_WINDOW_MS);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) {
    // limpeza ocasional
    Array.from(hits.keys())
      .slice(0, 2500)
      .forEach(k => hits.delete(k));
  }
  return list.length > RATE_MAX;
};
export const resetRateLimit = () => hits.clear();

export type SubmitMeta = {
  origin?: string | null;
  referer?: string | null;
  ip?: string | null;
};
export type SubmitResult = {
  ok: boolean;
  status: number;
  code?: string;
  redirect?: string | null;
  results?: { contatoId: number; fluxosIniciados: number }[];
};

/**
 * Processa um envio público. Nunca lança para o site: devolve status/código.
 * Aceita um lead ou vários (`leads: [...]`, formato do RD Station).
 */
export const submitLeadForm = async (
  publicKey: string,
  body: any,
  meta: SubmitMeta
): Promise<SubmitResult> => {
  const form = await LeadForm.findOne({
    where: { publicKey: String(publicKey || "") }
  });
  if (!form || !form.isActive)
    return { ok: false, status: 404, code: "ERR_LEAD_FORM_NOT_FOUND" };

  const origin = originHost(meta.origin) || originHost(meta.referer);
  const record = async (status: string, extra: any = {}) => {
    try {
      await LeadFormSubmission.create({
        companyId: form.companyId,
        formId: form.id,
        status,
        origin,
        ip: meta.ip ? String(meta.ip).slice(0, 60) : null,
        ...extra
      } as any);
    } catch (err: any) {
      logger.warn(
        `[Formulários] não gravou o envio do formulário ${form.id}: ${err?.message}`
      );
    }
  };

  // Navegador de um site que não está na lista.
  const allowed = form.allowedOrigins || [];
  if (allowed.length && meta.origin && (!origin || !allowed.includes(origin))) {
    await record("invalid", {
      error: `site não permitido: ${origin || meta.origin}`
    });
    return { ok: false, status: 403, code: "ERR_LEAD_FORM_ORIGIN_NOT_ALLOWED" };
  }

  if (rateLimited(`${meta.ip || "?"}:${form.id}`)) {
    return { ok: false, status: 429, code: "ERR_LEAD_FORM_TOO_MANY" };
  }

  const raw = body && typeof body === "object" ? body : {};
  const redirect = form.redirectUrl || null;

  // Robô: campo escondido preenchido. Responde "ok" para não ensinar o robô.
  if (String(raw[HONEYPOT] || "").trim()) {
    await record("spam", { payload: { motivo: "campo anti-robô preenchido" } });
    return { ok: true, status: 200, redirect };
  }

  const leads: any[] = Array.isArray(raw.leads)
    ? raw.leads.slice(0, 50)
    : [raw];
  const map = form.fieldMap || DEFAULT_FIELD_MAP;
  const results: { contatoId: number; fluxosIniciados: number }[] = [];
  let lastError: string | null = null;

  const fromEmbed = raw._src === "embed";
  const builderFields: any[] = fromEmbed
    ? (form.config ? cleanConfig(form.config) : defaultConfig()).fields
    : [];

  for (const lead of leads) {
    const fields = flatten(
      Object.fromEntries(
        Object.entries(lead || {}).filter(([k]) => !RESERVED.has(k))
      )
    );
    const phoneRaw = pick(fields, map.telefone || DEFAULT_FIELD_MAP.telefone);
    const phone = normalizePhone(phoneRaw);
    const name = pick(fields, map.nome || DEFAULT_FIELD_MAP.nome).slice(0, 120);
    const email = pick(fields, map.email || DEFAULT_FIELD_MAP.email).slice(
      0,
      120
    );
    const utm: Record<string, string> = {};
    UTM_KEYS.forEach(k => {
      const v = pick(fields, [k]);
      if (v) utm[k] = v.slice(0, 200);
    });

    // Formulário do script: confere os obrigatórios montados no construtor.
    const missing = builderFields
      .filter(f => f.required && f.name !== "telefone")
      .filter(f => {
        const v = String(fields[f.name] ?? "")
          .trim()
          .toLowerCase();
        return f.type === "checkbox"
          ? !["on", "true", "1", "sim", "yes"].includes(v)
          : !v;
      });
    if (missing.length) {
      lastError = "ERR_LEAD_FORM_REQUIRED_FIELD";
      // eslint-disable-next-line no-await-in-loop
      await record("invalid", {
        error:
          `campo obrigatório: ${missing.map(f => f.label).join(", ")}`.slice(
            0,
            300
          ),
        payload: fields
      });
      continue;
    }
    builderFields
      .filter(f => f.type === "checkbox")
      .forEach(f => {
        const v = String(fields[f.name] ?? "")
          .trim()
          .toLowerCase();
        fields[f.name] = ["on", "true", "1", "sim", "yes"].includes(v)
          ? "sim"
          : "não";
      });

    if (!phone) {
      lastError = phoneRaw
        ? "ERR_LEAD_FORM_PHONE_INVALID"
        : "ERR_LEAD_FORM_PHONE_REQUIRED";
      // eslint-disable-next-line no-await-in-loop
      await record("invalid", {
        error: phoneRaw
          ? `telefone inválido: ${phoneRaw.slice(0, 40)}`
          : "telefone não enviado",
        payload: fields
      });
      continue;
    }

    try {
      // eslint-disable-next-line global-require
      const {
        findOrCreateContactByNumber
      } = require("../FlowServices/FlowService");
      // eslint-disable-next-line no-await-in-loop
      const contact: Contact = await findOrCreateContactByNumber(
        form.companyId,
        phone,
        name || undefined
      );
      const patch: any = {};
      if (name && /^\d+$/.test(String(contact.name || ""))) patch.name = name;
      if (email && !contact.email) patch.email = email;
      // eslint-disable-next-line no-await-in-loop
      if (Object.keys(patch).length) await contact.update(patch);

      const payload = {
        ...fields,
        ...utm,
        nome: name || contact.name,
        telefone: phone,
        email: email || contact.email || "",
        formulario: form.name,
        site: origin || ""
      };

      // eslint-disable-next-line global-require
      const { triggerApiEvent } = require("../FlowServices/FlowEngine");
      // eslint-disable-next-line no-await-in-loop
      const sub = await LeadFormSubmission.create({
        companyId: form.companyId,
        formId: form.id,
        contactId: contact.id,
        status: "ok",
        origin,
        ip: meta.ip ? String(meta.ip).slice(0, 60) : null,
        payload
      } as any);
      // eslint-disable-next-line no-await-in-loop
      const fired = await triggerApiEvent(
        form.companyId,
        form.eventKey,
        contact,
        {
          reference: `form:${form.id}:${sub.id}`,
          payload
        }
      );
      const started = fired?.started?.length || 0;
      // eslint-disable-next-line no-await-in-loop
      await sub.update({ flowsStarted: started });
      results.push({ contatoId: contact.id, fluxosIniciados: started });
    } catch (err: any) {
      lastError = "ERR_LEAD_FORM_INTERNAL";
      logger.error(
        `[Formulários] erro no envio do formulário ${form.id}: ${err?.message}`
      );
      // eslint-disable-next-line no-await-in-loop
      await record("error", {
        error: String(err?.message || err).slice(0, 300),
        payload: fields
      });
    }
  }

  if (results.length) {
    await form.update({
      submissionsCount: (form.submissionsCount || 0) + results.length,
      lastSubmissionAt: new Date()
    });
    return { ok: true, status: 200, redirect, results };
  }
  const status = lastError === "ERR_LEAD_FORM_INTERNAL" ? 500 : 400;
  return {
    ok: false,
    status,
    code: lastError || "ERR_LEAD_FORM_PHONE_REQUIRED",
    redirect
  };
};
