import { Op } from "sequelize";
import Whatsapp from "../../models/Whatsapp";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import * as EvoHubProvider from "../EvoHubServices/EvoHubProvider";
import { logger } from "../../utils/logger";

/**
 * Avisos para a EQUIPE (vendedor, qualidade, responsável) — 16/12/2026.
 *
 * Saem SEMPRE pelo número oficial (EvoHub) com template de Utilidade: a
 * conexão QR Code estava sendo banida pelo WhatsApp por mandar avisos
 * automáticos. Não há volta para QR Code (decisão do Ryan).
 *
 * Templates (nomes padrão, trocáveis em Configurações):
 *  - aviso_vendedor_lead    {{1}} vendedor {{2}} cliente {{3}} WhatsApp {{4}} origem {{5}} observação
 *  - aviso_cliente_recepcao {{1}} vendedor {{2}} cliente {{3}} interesse {{4}} distribuição
 *  - aviso_qualidade        {{1}} cliente {{2}} WhatsApp {{3}} resposta {{4}} referência
 *  - aviso_interno          {{1}} texto {{2}} cliente {{3}} WhatsApp
 */

export type TeamNoticeKind =
  "seller_lead" | "reception" | "quality" | "internal";

export const TEAM_TEMPLATES: Record<
  TeamNoticeKind,
  { setting: string; name: string; params: number }
> = {
  seller_lead: {
    setting: "teamTplSellerLead",
    name: "aviso_vendedor_lead",
    params: 5
  },
  reception: {
    setting: "teamTplReception",
    name: "aviso_cliente_recepcao",
    params: 4
  },
  quality: { setting: "teamTplQuality", name: "aviso_qualidade", params: 4 },
  internal: { setting: "teamTplInternal", name: "aviso_interno", params: 3 }
};

const onlyDigits = (v: any): string => String(v || "").replace(/\D/g, "");

/** (16) 99123-4567 a partir de 5516991234567 — só para leitura humana. */
export function prettyPhone(raw: any): string {
  const d = onlyDigits(raw);
  const local = d.startsWith("55") && d.length >= 12 ? d.slice(2) : d;
  if (local.length === 11)
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  if (local.length === 10)
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  return d || "-";
}

export const firstName = (name: any): string =>
  String(name || "")
    .trim()
    .split(/\s+/)[0] || "-";

/**
 * A Meta recusa parâmetro vazio, com quebra de linha, tab ou 4+ espaços
 * seguidos; também limita o tamanho. Compacta tudo numa linha.
 */
export function cleanParam(v: any, max = 400): string {
  const s = String(v ?? "")
    .replace(/\s*[\r\n\t]+\s*/g, " · ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return (s || "-").slice(0, max);
}

/** Conexão oficial que envia os avisos: preferida > configurada > 1ª oficial conectada. */
export async function resolveNoticeConnection(
  companyId: number,
  preferredId?: number | null
): Promise<Whatsapp | null> {
  const ids = [
    Number(preferredId) || 0,
    Number(await GetCompanySetting(companyId, "teamNotifyWhatsappId", "")) || 0
  ].filter(Boolean);
  for (const id of ids) {
    const c = await Whatsapp.findOne({ where: { id, companyId } });
    if (c && c.channel === "whatsapp_oficial") return c;
  }
  return Whatsapp.findOne({
    where: {
      companyId,
      channel: "whatsapp_oficial",
      status: { [Op.ne]: "DISCONNECTED" }
    },
    order: [
      ["isDefault", "DESC"],
      ["id", "ASC"]
    ]
  });
}

export interface TeamNoticeResult {
  ok: boolean;
  to: string;
  template: string;
  error?: string;
}

/** Envia um aviso à equipe. Nunca lança: devolve ok=false com o motivo. */
export async function sendTeamNotice(
  companyId: number,
  kind: TeamNoticeKind,
  to: any,
  params: any[],
  opts: { whatsappId?: number | null } = {}
): Promise<TeamNoticeResult> {
  const spec = TEAM_TEMPLATES[kind];
  const template = String(
    (await GetCompanySetting(companyId, spec.setting, "")) || spec.name
  ).trim();
  const number = onlyDigits(to);
  if (number.length < 10) {
    return {
      ok: false,
      to: number,
      template,
      error: "WhatsApp do destinatário não cadastrado"
    };
  }
  const conn = await resolveNoticeConnection(companyId, opts.whatsappId);
  if (!conn) {
    logger.error(
      `[Avisos] empresa ${companyId}: nenhuma conexão oficial para enviar "${template}"`
    );
    return {
      ok: false,
      to: number,
      template,
      error: "Nenhuma conexão oficial (EvoHub) para enviar avisos"
    };
  }
  const values = Array.from({ length: spec.params }, (_, i) =>
    cleanParam(params[i])
  );
  try {
    await EvoHubProvider.sendTemplate(conn, number, template, "pt_BR", [
      { type: "body", parameters: values.map(text => ({ type: "text", text })) }
    ]);
    logger.info(
      `[Avisos] "${template}" enviado para ${number} via ${conn.name} (${conn.id})`
    );
    return { ok: true, to: number, template };
  } catch (err: any) {
    const msg = err?.response?.data?.error?.message || err?.message || "erro";
    logger.error(
      `[Avisos] falha ao enviar "${template}" para ${number} via ${conn.name}: ${msg}`
    );
    return { ok: false, to: number, template, error: msg };
  }
}
