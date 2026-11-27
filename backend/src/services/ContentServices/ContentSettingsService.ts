import Setting from "../../models/Setting";
import AppError from "../../errors/AppError";
import ContentCategory from "../../models/ContentCategory";
import { DEFAULT_SEND_WINDOW } from "../FlowServices/flowRuntime";
import { FlowSendWindow } from "../../models/Flow";

/**
 * Conteúdo recorrente (fase 5) — configurações e categorias. Validado com o
 * Ryan (27/11/2026): limite configurável por categoria + teto geral; opt-out
 * por categoria; categorias padrão abaixo (editáveis).
 */

export const DEFAULT_CATEGORIES = [
  { key: "seguranca", name: "Segurança e recall", description: "Recall, dicas de segurança, revisão preventiva.", limitCount: null, limitDays: 30 },
  { key: "ofertas", name: "Ofertas", description: "Promoções de veículos, peças, serviços, consórcio e locação.", limitCount: 2, limitDays: 30 },
  { key: "curiosidades", name: "Curiosidades e conteúdo", description: "Novidades VW, dicas de uso, relacionamento.", limitCount: 2, limitDays: 30 },
  { key: "eventos", name: "Eventos e convites", description: "Lançamentos, test-drive, eventos na loja.", limitCount: 2, limitDays: 30 }
];

export interface ContentSettings {
  globalLimitCount: number | null; // teto geral (todas as categorias)
  globalLimitDays: number;
  optOutKeywords: string[];
  optOutReply: string;
  sendPerMinute: number;
  sendWindow: FlowSendWindow;
}

export const DEFAULT_SETTINGS: ContentSettings = {
  globalLimitCount: 4,
  globalLimitDays: 30,
  optOutKeywords: ["sair", "parar", "cancelar", "descadastrar", "stop", "nao quero receber", "nao quero mais receber"],
  optOutReply: "Pronto! Você não vai mais receber mensagens de {categoria}. Se mudar de ideia, é só falar com a gente.",
  sendPerMinute: 30,
  sendWindow: DEFAULT_SEND_WINDOW
};

const KEY = "contentSettings";

export async function getContentSettings(companyId: number): Promise<ContentSettings> {
  const row = await Setting.findOne({ where: { companyId, key: KEY } });
  if (!row?.value) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) };
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export async function saveContentSettings(companyId: number, data: any): Promise<ContentSettings> {
  const cur = await getContentSettings(companyId);
  const next: ContentSettings = { ...cur };
  if (data.globalLimitCount !== undefined) {
    const n = data.globalLimitCount === null || data.globalLimitCount === "" ? null : Math.floor(Number(data.globalLimitCount));
    if (n !== null && (!Number.isFinite(n) || n < 1 || n > 100)) throw new AppError("ERR_CONTENT_INVALID_LIMIT", 400);
    next.globalLimitCount = n;
  }
  if (data.globalLimitDays !== undefined) {
    const d = Math.floor(Number(data.globalLimitDays));
    if (!Number.isFinite(d) || d < 1 || d > 365) throw new AppError("ERR_CONTENT_INVALID_LIMIT", 400);
    next.globalLimitDays = d;
  }
  if (data.optOutKeywords !== undefined) {
    const list = (Array.isArray(data.optOutKeywords) ? data.optOutKeywords : String(data.optOutKeywords).split(","))
      .map((k: any) => String(k).trim())
      .filter(Boolean)
      .slice(0, 30);
    if (!list.length) throw new AppError("ERR_CONTENT_KEYWORDS_REQUIRED", 400);
    next.optOutKeywords = list;
  }
  if (data.optOutReply !== undefined) next.optOutReply = String(data.optOutReply || "").slice(0, 500);
  if (data.sendPerMinute !== undefined) {
    const n = Math.floor(Number(data.sendPerMinute));
    if (!Number.isFinite(n) || n < 1 || n > 300) throw new AppError("ERR_CONTENT_INVALID_RATE", 400);
    next.sendPerMinute = n;
  }
  if (data.sendWindow !== undefined && data.sendWindow && typeof data.sendWindow === "object") {
    const days: Record<string, [number, number] | null> = {};
    for (let i = 0; i < 7; i += 1) {
      const r = data.sendWindow.days?.[String(i)];
      days[String(i)] = Array.isArray(r) && Number(r[1]) > Number(r[0]) ? [Math.max(0, Number(r[0])), Math.min(24, Number(r[1]))] : null;
    }
    next.sendWindow = { enabled: !!data.sendWindow.enabled, days };
  }
  const [row] = await Setting.findOrCreate({ where: { companyId, key: KEY }, defaults: { companyId, key: KEY, value: "{}" } as any });
  await row.update({ value: JSON.stringify(next) });
  return next;
}

// ------------------------------------------------------------ categorias

export async function ensureDefaultCategories(companyId: number): Promise<void> {
  const count = await ContentCategory.count({ where: { companyId } });
  if (count) return;
  for (let i = 0; i < DEFAULT_CATEGORIES.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    await ContentCategory.findOrCreate({
      where: { companyId, key: DEFAULT_CATEGORIES[i].key },
      defaults: { companyId, ...DEFAULT_CATEGORIES[i], position: i, isActive: true } as any
    });
  }
}

export async function listCategories(companyId: number): Promise<ContentCategory[]> {
  await ensureDefaultCategories(companyId);
  return ContentCategory.findAll({ where: { companyId }, order: [["position", "ASC"], ["id", "ASC"]] });
}

const cleanLimit = (data: any, cat: any) => {
  const patch: any = {};
  if (data.limitCount !== undefined) {
    const n = data.limitCount === null || data.limitCount === "" ? null : Math.floor(Number(data.limitCount));
    if (n !== null && (!Number.isFinite(n) || n < 1 || n > 100)) throw new AppError("ERR_CONTENT_INVALID_LIMIT", 400);
    patch.limitCount = n;
  }
  if (data.limitDays !== undefined) {
    const d = Math.floor(Number(data.limitDays));
    if (!Number.isFinite(d) || d < 1 || d > 365) throw new AppError("ERR_CONTENT_INVALID_LIMIT", 400);
    patch.limitDays = d;
  }
  if (data.name !== undefined) {
    const name = String(data.name || "").trim();
    if (!name) throw new AppError("ERR_CONTENT_CATEGORY_NAME_REQUIRED", 400);
    patch.name = name.slice(0, 80);
  }
  if (data.description !== undefined) patch.description = data.description || null;
  if (data.isActive !== undefined) patch.isActive = !!data.isActive;
  return { ...cat, ...patch };
};

export async function createCategory(companyId: number, data: any): Promise<ContentCategory> {
  const key = String(data?.key || "").trim().toLowerCase();
  if (!/^[a-z0-9_]{2,40}$/.test(key)) throw new AppError("ERR_CONTENT_CATEGORY_INVALID_KEY", 400);
  if (await ContentCategory.findOne({ where: { companyId, key } })) throw new AppError("ERR_CONTENT_CATEGORY_KEY_IN_USE", 400);
  const values = cleanLimit({ name: data?.name, ...data }, { limitDays: 30, limitCount: null });
  const max = (await ContentCategory.max("position", { where: { companyId } })) as number;
  return ContentCategory.create({ companyId, key, ...values, position: (max || 0) + 1, isActive: true } as any);
}

export async function updateCategory(companyId: number, id: number, data: any): Promise<ContentCategory> {
  const cat = await ContentCategory.findOne({ where: { id, companyId } });
  if (!cat) throw new AppError("ERR_CONTENT_CATEGORY_NOT_FOUND", 404);
  const values = cleanLimit(data || {}, {});
  await cat.update(values);
  return cat;
}
