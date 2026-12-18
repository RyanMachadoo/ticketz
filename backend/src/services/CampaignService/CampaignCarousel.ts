import fs from "fs";
import path from "path";
import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";

/**
 * Templates de CARROSSEL da Meta na campanha oficial (18/12/2026, validado com
 * o Ryan): um anexo (imagem ou vídeo, conforme o template) por cartão e
 * campos para as variáveis de cada cartão (texto e link do botão).
 *
 * Formato salvo em Campaign.templateCards (um item por cartão, na ordem):
 *   { mediaPath, mediaName, bodyParams: string[], buttonParams: { [i]: string } }
 */

export const MAX_CARDS = 10;

export interface CampaignCard {
  mediaPath?: string | null;
  mediaName?: string | null;
  bodyParams?: string[];
  buttonParams?: Record<string, string>;
}

const up = (v: any) => String(v || "").toUpperCase();
const placeholderCount = (text: string): number => {
  const nums = (String(text || "").match(/{{\s*(\d+)\s*}}/g) || []).map(m =>
    Number(m.replace(/\D/g, ""))
  );
  return nums.length ? Math.max(...nums) : 0;
};

/** Cartões do carrossel na definição do template (vazio se não for carrossel). */
export function templateCarouselCards(tpl: any): any[] {
  const comps = Array.isArray(tpl?.components) ? tpl.components : [];
  const carousel = comps.find((c: any) => up(c?.type) === "CAROUSEL");
  return Array.isArray(carousel?.cards) ? carousel.cards : [];
}

/** O que um cartão do template pede: formato da mídia, variáveis e botões. */
export function cardInfo(card: any) {
  const comps = Array.isArray(card?.components) ? card.components : [];
  const header = comps.find((c: any) => up(c?.type) === "HEADER");
  const body = comps.find((c: any) => up(c?.type) === "BODY");
  const buttonsBlock = comps.find((c: any) => up(c?.type) === "BUTTONS");
  const buttons: any[] = Array.isArray(buttonsBlock?.buttons)
    ? buttonsBlock.buttons
    : [];
  return {
    format: up(header?.format) === "VIDEO" ? "VIDEO" : "IMAGE",
    bodyText: String(body?.text || ""),
    bodyVars: placeholderCount(body?.text),
    buttons: buttons.map((b: any, index: number) => ({
      index,
      type: up(b?.type),
      text: String(b?.text || ""),
      url: String(b?.url || ""),
      urlVar: up(b?.type) === "URL" && placeholderCount(b?.url) > 0
    }))
  };
}

/**
 * Normaliza os cartões vindos da tela. A mídia NUNCA vem da tela: é mantida a
 * do registro (só muda pelo endpoint de upload).
 */
export function sanitizeTemplateCards(
  input: any,
  existing?: CampaignCard[] | null
): CampaignCard[] | null {
  if (!Array.isArray(input)) return null;
  const prev = Array.isArray(existing) ? existing : [];
  return input.slice(0, MAX_CARDS).map((c: any, i: number) => {
    const bodyParams = Array.isArray(c?.bodyParams)
      ? c.bodyParams.map((x: any) => String(x ?? ""))
      : [];
    const buttonParams: Record<string, string> = {};
    if (c?.buttonParams && typeof c.buttonParams === "object") {
      Object.entries(c.buttonParams).forEach(([k, v]) => {
        if (/^\d+$/.test(k)) buttonParams[k] = String(v ?? "");
      });
    }
    return {
      mediaPath: prev[i]?.mediaPath || null,
      mediaName: prev[i]?.mediaName || null,
      bodyParams,
      buttonParams
    };
  });
}

/**
 * Monta o componente "carousel" do envio (Cloud API). `getMedia` devolve o
 * objeto da mídia ({ id } ou { link }) do cartão. Lança erro se faltar mídia.
 */
export async function buildCarouselComponent(
  tplCards: any[],
  cards: CampaignCard[] | null | undefined,
  processText: (s: string) => string,
  getMedia: (index: number, card: CampaignCard, kind: "image" | "video") => Promise<any>
): Promise<any> {
  const list = Array.isArray(cards) ? cards : [];
  const out: any[] = [];
  for (let i = 0; i < tplCards.length; i += 1) {
    const info = cardInfo(tplCards[i]);
    const card = list[i] || {};
    if (!card.mediaPath) {
      throw new Error(`cartão ${i + 1} do carrossel sem mídia anexada`);
    }
    const kind = info.format === "VIDEO" ? "video" : "image";
    const media = await getMedia(i, card, kind);
    const components: any[] = [
      { type: "header", parameters: [{ type: kind, [kind]: media }] }
    ];
    if (info.bodyVars > 0) {
      components.push({
        type: "body",
        parameters: Array.from({ length: info.bodyVars }, (_, k) => ({
          type: "text",
          text: processText((card.bodyParams || [])[k] ?? "") || "-"
        }))
      });
    }
    info.buttons.forEach(b => {
      if (b.type === "QUICK_REPLY") {
        components.push({
          type: "button",
          sub_type: "quick_reply",
          index: String(b.index),
          parameters: [{ type: "payload", payload: b.text || `card${i}` }]
        });
      } else if (b.urlVar) {
        components.push({
          type: "button",
          sub_type: "url",
          index: String(b.index),
          parameters: [
            {
              type: "text",
              text: processText((card.buttonParams || {})[String(b.index)] ?? "")
            }
          ]
        });
      }
    });
    out.push({ card_index: i, components });
  }
  return { type: "carousel", cards: out };
}

const fill = (text: string, params: string[]) =>
  String(text || "").replace(/\{\{\s*(\d+)\s*\}\}/g, (_m, n) => {
    const v = params[Number(n) - 1];
    return v !== undefined ? v : `{{${n}}}`;
  });

/** Texto dos cartões para o histórico da conversa. */
export function renderCarouselText(
  tplCards: any[],
  cards: CampaignCard[] | null | undefined,
  processText: (s: string) => string
): string {
  const list = Array.isArray(cards) ? cards : [];
  return tplCards
    .map((tc, i) => {
      const info = cardInfo(tc);
      const params = (list[i]?.bodyParams || []).map(p => processText(p));
      const icon = info.format === "VIDEO" ? "🎞️" : "🖼️";
      const btns = info.buttons
        .map(b => (b.text ? `[ ${b.text} ]` : ""))
        .filter(Boolean)
        .join("   ");
      return [`${icon} Cartão ${i + 1}`, fill(info.bodyText, params), btns]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}

const findCampaign = async (companyId: number, id: number) => {
  const campaign = await Campaign.findOne({ where: { id, companyId } });
  if (!campaign) throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  return campaign;
};

const removeFile = (rel?: string | null) => {
  if (!rel) return;
  const filePath = path.resolve("public", rel);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

/** POST /campaigns/:id/card-media/:index — anexo de um cartão. */
export async function saveCardMedia(
  companyId: number,
  id: number,
  index: number,
  file?: Express.Multer.File
): Promise<CampaignCard[]> {
  if (!file) throw new AppError("ERR_CAMPAIGN_CARD_FILE_REQUIRED", 400);
  let campaign: Campaign;
  try {
    if (!Number.isInteger(index) || index < 0 || index >= MAX_CARDS) {
      throw new AppError("ERR_CAMPAIGN_CARD_INVALID", 400);
    }
    if (!/^(image|video)\//.test(file.mimetype || "")) {
      throw new AppError("ERR_CAMPAIGN_CARD_MEDIA_TYPE", 400);
    }
    campaign = await findCampaign(companyId, id);
  } catch (err) {
    // arquivo recusado não fica sobrando em public/
    removeFile(file.filename);
    throw err;
  }
  const cards: CampaignCard[] = Array.isArray(campaign.templateCards)
    ? campaign.templateCards.map(c => ({ ...c }))
    : [];
  while (cards.length <= index) cards.push({ bodyParams: [], buttonParams: {} });
  const old = cards[index].mediaPath;
  cards[index] = {
    ...cards[index],
    mediaPath: file.filename,
    mediaName: file.originalname
  };
  await campaign.update({ templateCards: cards });
  if (old && old !== file.filename) removeFile(old);
  return cards;
}

/** DELETE /campaigns/:id/card-media/:index */
export async function removeCardMedia(
  companyId: number,
  id: number,
  index: number
): Promise<CampaignCard[]> {
  const campaign = await findCampaign(companyId, id);
  const cards: CampaignCard[] = Array.isArray(campaign.templateCards)
    ? campaign.templateCards.map(c => ({ ...c }))
    : [];
  if (cards[index]?.mediaPath) {
    removeFile(cards[index].mediaPath);
    cards[index] = { ...cards[index], mediaPath: null, mediaName: null };
    await campaign.update({ templateCards: cards });
  }
  return cards;
}
