import { QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import normalizePhone from "../../helpers/NormalizePhone";
import Whatsapp from "../../models/Whatsapp";

/**
 * Janela de atendimento de 24h da Meta (22/12/2026, validado com o Ryan).
 *
 * Nas conexões OFICIAIS (EvoHub / Cloud API), mensagem livre (texto, mídia,
 * áudio) só pode sair até 24h depois da última mensagem do cliente. Depois
 * disso, só template aprovado. Este é o único lugar que calcula a janela: a
 * trava do envio, o contador da conversa, a lista, os fluxos e a IA usam daqui.
 *
 * O número é comparado com e sem o 9º dígito: a Meta costuma devolver o
 * cliente sem ele, e o cadastro (planilha/CRM) costuma ter.
 *
 * Conexões por QR Code não têm essa regra.
 */

export const META_WINDOW_MS = 24 * 60 * 60 * 1000;
export const OFFICIAL_CHANNEL = "whatsapp_oficial";
export const WINDOW_CLOSED_ERROR = "ERR_WA_WINDOW_CLOSED";

export interface MetaWindow {
  official: boolean;
  open: boolean;
  lastCustomerAt: string | null;
  closesAt: string | null;
}

export const isOfficial = (conn?: { channel?: string } | null): boolean =>
  conn?.channel === OFFICIAL_CHANNEL;

/** Variações do número: com/sem 55 e com/sem o 9º dígito. */
export function numberVariants(raw: string): string[] {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return [];
  const withDdi =
    digits.length <= 11 && !digits.startsWith("55") ? `55${digits}` : digits;
  // o valor original entra também: contatos do QR Code podem ser "...@lid"
  const set = new Set<string>([String(raw).trim(), digits, withDdi]);
  const n = normalizePhone(withDdi);
  set.add(n.phone);
  set.add(n.wphone);
  if (/^55\d{2}9\d{8}$/.test(n.phone)) {
    set.add(`${n.phone.slice(0, 4)}${n.phone.slice(5)}`);
  }
  return Array.from(set).filter(Boolean);
}

/**
 * Última mensagem de cada cliente (número) em cada conexão.
 * Devolve um mapa "conexão:número" -> data. `since` limita a busca (a lista só
 * precisa saber de quem ainda está na janela).
 */
async function lastInbound(
  companyId: number,
  whatsappIds: number[],
  numbers: string[],
  since?: Date
): Promise<Map<string, Date>> {
  const map = new Map<string, Date>();
  if (!whatsappIds.length || !numbers.length) return map;
  const rows: any[] = await sequelize.query(
    `SELECT t."whatsappId", c.number, MAX(m."createdAt") AS last
       FROM "Contacts" c
       JOIN "Messages" m ON m."contactId" = c.id AND m."fromMe" = false
       JOIN "Tickets" t ON t.id = m."ticketId"
      WHERE c."companyId" = :companyId
        AND c.number IN (:numbers)
        AND t."whatsappId" IN (:whatsappIds)
        ${since ? `AND m."createdAt" > :since` : ""}
      GROUP BY t."whatsappId", c.number`,
    {
      replacements: { companyId, numbers, whatsappIds, since: since || null },
      type: QueryTypes.SELECT
    }
  );
  rows.forEach(r => map.set(`${r.whatsappId}:${r.number}`, new Date(r.last)));
  return map;
}

const latest = (
  map: Map<string, Date>,
  whatsappId: number,
  variants: string[]
): Date | null =>
  variants.reduce((acc: Date | null, n) => {
    const d = map.get(`${whatsappId}:${n}`);
    return d && (!acc || d > acc) ? d : acc;
  }, null);

const toWindow = (last: Date | null, now = Date.now()): MetaWindow => {
  const closes = last ? last.getTime() + META_WINDOW_MS : 0;
  return {
    official: true,
    open: closes > now,
    lastCustomerAt: last ? last.toISOString() : null,
    closesAt: last ? new Date(closes).toISOString() : null
  };
};

/** Janela de um cliente numa conexão. */
export async function getMetaWindow(
  conn: Whatsapp | null,
  number: string
): Promise<MetaWindow> {
  if (!isOfficial(conn)) {
    return {
      official: false,
      open: true,
      lastCustomerAt: null,
      closesAt: null
    };
  }
  const variants = numberVariants(number);
  const map = await lastInbound(conn.companyId, [conn.id], variants);
  return toWindow(latest(map, conn.id, variants));
}

/** O cliente falou nesta conexão nas últimas 24h? Vale para qualquer canal. */
export async function spokeInLast24h(
  conn: Whatsapp,
  number: string
): Promise<boolean> {
  const variants = numberVariants(number);
  const since = new Date(Date.now() - META_WINDOW_MS);
  const map = await lastInbound(conn.companyId, [conn.id], variants, since);
  return map.size > 0;
}

/**
 * Trava do envio livre no número oficial. Fica dentro do EvoHubProvider: todo
 * caminho (atendente, IA, fluxos, avisos automáticos) passa por aqui.
 */
export async function assertMetaWindowOpen(
  conn: Whatsapp,
  number: string
): Promise<void> {
  const w = await getMetaWindow(conn, number);
  if (!w.open) {
    throw Object.assign(
      new Error(
        "Fora da janela de 24h da Meta: o cliente não falou nas últimas 24h. Use um template."
      ),
      { windowClosed: true, response: { status: 400 } }
    );
  }
}

/** Erro para a tela quando a trava barrou o envio (ou null se foi outro erro). */
export const windowClosedAppError = (err: any): AppError | null =>
  err?.windowClosed ? new AppError(WINDOW_CLOSED_ERROR, 400) : null;

/**
 * Preenche `metaWindowClosesAt` nos tickets da lista (uma consulta só).
 * null = janela fechada. Tickets de QR Code ou finalizados não recebem o campo.
 */
export async function fillTicketsWindow(
  companyId: number,
  tickets: any[]
): Promise<void> {
  const targets = tickets.filter(
    t => t.status !== "closed" && isOfficial(t.whatsapp) && t.contact?.number
  );
  if (!targets.length) return;
  const variantsOf = new Map<number, string[]>();
  targets.forEach(t => variantsOf.set(t.id, numberVariants(t.contact.number)));
  const map = await lastInbound(
    companyId,
    Array.from(new Set(targets.map(t => Number(t.whatsappId)))),
    Array.from(new Set(Array.from(variantsOf.values()).flat())),
    new Date(Date.now() - META_WINDOW_MS)
  );
  targets.forEach(t => {
    const w = toWindow(latest(map, t.whatsappId, variantsOf.get(t.id)));
    t.setDataValue("metaWindowClosesAt", w.open ? w.closesAt : null);
  });
}
