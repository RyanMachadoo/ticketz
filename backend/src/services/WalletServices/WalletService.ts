import { Op, QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import {
  asWhere,
  can,
  contactSql,
  getAccess,
  isTeammate,
  seesAll
} from "../AccessServices/AccessService";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import { websocketUpdateTicket } from "../TicketServices/UpdateTicketService";
import { logger } from "../../utils/logger";

/**
 * Carteira de clientes (16/12/2026, validado com o Ryan):
 *  - cada cliente tem no máximo um vendedor dono (Contacts.walletUserId);
 *  - o vendedor vê só a carteira dele; admin e recepção veem todas;
 *  - visita de cliente que já é de outro vendedor NÃO troca o dono;
 *    só admin transfere;
 *  - cliente da carteira que demonstra interesse (fluxo ou IA) vai para o
 *    dono, não para o rodízio.
 */

export const isManager = (u: User | null | undefined): boolean =>
  !!u && (u.profile === "admin" || !!u.super);
export const canSeeAllWallets = (u: User | null | undefined): boolean =>
  isManager(u) || !!u?.isReception;

/**
 * De quem este usuário vê a carteira (22/12/2026): null = de todos (admin,
 * recepção e perfis de alcance total); senão, a equipe dos setores dele ou só
 * a dele.
 */
export async function walletTeam(u: User): Promise<number[] | null> {
  if (canSeeAllWallets(u)) return null;
  const access = await getAccess(u.id);
  if (seesAll(access)) return null;
  return access.scope === "sector" ? access.teamIds : [u.id];
}

const SAFE_USER = [
  "id",
  "name",
  "email",
  "whatsappNumber",
  "isSeller",
  "isReception",
  "presentOn",
  "profile"
];

/** Dono atual do cliente (só usuário da mesma empresa). */
export async function getOwner(contact: Contact | null): Promise<User | null> {
  if (!contact?.walletUserId) return null;
  return User.findOne({
    where: { id: contact.walletUserId, companyId: contact.companyId }
  });
}

/**
 * Define o dono. keepExisting=true (visita): se já houver outro dono, mantém e
 * devolve kept=true.
 */
export async function setOwner(
  contact: Contact,
  userId: number | null,
  opts: { keepExisting?: boolean } = {}
): Promise<{ changed: boolean; kept: boolean; ownerId: number | null }> {
  const current = contact.walletUserId || null;
  const next = userId ? Number(userId) : null;
  if (current === next)
    return { changed: false, kept: false, ownerId: current };
  if (opts.keepExisting && current && next) {
    const owner = await getOwner(contact);
    if (owner) return { changed: false, kept: true, ownerId: current };
  }
  await contact.update({
    walletUserId: next,
    walletAssignedAt: next ? new Date() : null
  });
  return { changed: true, kept: false, ownerId: next };
}

/** Atribui a conversa ao vendedor (aguardando, no nome dele). Best-effort. */
export async function assignTicketTo(
  ticketId: number | null | undefined,
  userId: number
): Promise<boolean> {
  if (!ticketId) return false;
  try {
    const ticket = await Ticket.findByPk(ticketId);
    if (!ticket) return false;
    await ticket.update({
      userId,
      status:
        ticket.status === "open" && ticket.userId === userId
          ? "open"
          : "pending",
      useAgent: false,
      chatbot: false
    });
    websocketUpdateTicket(ticket);
    return true;
  } catch (err: any) {
    logger.warn(
      `[Carteira] não atribuiu a conversa ${ticketId} ao usuário ${userId}: ${err?.message}`
    );
    return false;
  }
}

// ------------------------------------------------------------ listagem

export interface WalletQuery {
  userId?: any; // filtro de vendedor (gerente/recepção); "none" = sem dono
  search?: any;
  page?: any;
}

const PAGE = 50;

export async function listWallet(
  companyId: number,
  viewer: User,
  q: WalletQuery
) {
  const team = await walletTeam(viewer);
  const all = !team || team.length > 1;
  let ownerFilter: number | "none" | null = null;
  const wanted = Number(q.userId) || null;
  if (!team && q.userId === "none") ownerFilter = "none";
  else if (wanted && (!team || team.includes(wanted))) ownerFilter = wanted;

  const page = Math.max(1, Number(q.page) || 1);
  const search = String(q.search || "").trim();
  const digits = search.replace(/\D/g, "");

  const where: string[] = [`c."companyId" = :companyId`, `c."isGroup" = false`];
  if (ownerFilter === "none")
    where.push(
      `c."walletUserId" IS NULL`,
      `EXISTS (SELECT 1 FROM "StoreVisits" sv WHERE sv."contactId" = c.id)`
    );
  else if (ownerFilter) where.push(`c."walletUserId" = :owner`);
  else if (team) where.push(`c."walletUserId" IN (:team)`);
  else where.push(`c."walletUserId" IS NOT NULL`);
  if (search) {
    where.push(
      digits.length >= 4
        ? `(c.number LIKE :digits OR c.document LIKE :digits OR c.name ILIKE :like)`
        : `c.name ILIKE :like`
    );
  }
  const repl = {
    companyId,
    owner: typeof ownerFilter === "number" ? ownerFilter : null,
    team: team || [-1],
    like: `%${search}%`,
    digits: `%${digits}%`,
    limit: PAGE + 1,
    offset: (page - 1) * PAGE
  };
  const rows: any[] = await sequelize.query(
    `SELECT c.id, c.name, c.number, c.document, c."profilePicUrl", c."walletUserId", c."walletAssignedAt",
            u.name AS "ownerName",
            (SELECT MAX(sv."visitedAt") FROM "StoreVisits" sv WHERE sv."contactId" = c.id) AS "lastVisitAt",
            (SELECT COUNT(*) FROM "StoreVisits" sv WHERE sv."contactId" = c.id)::int AS "visits",
            (SELECT MAX(m."createdAt") FROM "Messages" m WHERE m."contactId" = c.id) AS "lastMessageAt",
            (SELECT t.id FROM "Tickets" t WHERE t."contactId" = c.id ORDER BY t."updatedAt" DESC LIMIT 1) AS "ticketId",
            (SELECT t.uuid FROM "Tickets" t WHERE t."contactId" = c.id ORDER BY t."updatedAt" DESC LIMIT 1) AS "ticketUuid",
            (SELECT json_agg(json_build_object('id', d.id, 'title', d.title, 'stage', s.name, 'kind', s.kind, 'pipeline', p.name, 'color', s.color))
               FROM "CrmDeals" d JOIN "CrmStages" s ON s.id = d."stageId" JOIN "CrmPipelines" p ON p.id = d."pipelineId"
              WHERE d."contactId" = c.id AND d.status = 'open') AS "openDeals",
            (SELECT json_agg(json_build_object('id', r.id, 'flow', f.name, 'status', r.status))
               FROM "FlowRuns" r JOIN "Flows" f ON f.id = r."flowId"
              WHERE r."contactId" = c.id AND r."isTest" = false AND r.status IN ('running', 'waiting')) AS "activeFlows"
       FROM "Contacts" c
       LEFT JOIN "Users" u ON u.id = c."walletUserId"
      WHERE ${where.join(" AND ")}
      ORDER BY COALESCE((SELECT MAX(sv."visitedAt") FROM "StoreVisits" sv WHERE sv."contactId" = c.id), c."walletAssignedAt", c."updatedAt") DESC
      LIMIT :limit OFFSET :offset`,
    { replacements: repl, type: QueryTypes.SELECT }
  );
  const hasMore = rows.length > PAGE;
  return {
    contacts: rows.slice(0, PAGE),
    hasMore,
    page,
    canSeeAll: all,
    canTransfer: can(await getAccess(viewer.id), "team.reassign")
  };
}

/** Resumo por vendedor (gerente/recepção). */
export async function walletSummary(
  companyId: number,
  team: number[] | null = null
) {
  const rows: any[] = await sequelize.query(
    `SELECT u.id, u.name, u."isSeller", u."presentOn",
            (SELECT COUNT(*) FROM "Contacts" c WHERE c."walletUserId" = u.id)::int AS clients,
            (SELECT COUNT(*) FROM "StoreVisits" sv WHERE sv."userId" = u.id AND sv."visitedAt" >= NOW() - INTERVAL '30 days')::int AS "visits30d",
            (SELECT COUNT(*) FROM "StoreVisits" sv WHERE sv."userId" = u.id AND sv.status = 'won' AND sv."visitedAt" >= NOW() - INTERVAL '30 days')::int AS "won30d"
       FROM "Users" u
      WHERE u."companyId" = :companyId ${team ? `AND u.id IN (:team)` : ""} AND (u."isSeller" = true OR EXISTS (SELECT 1 FROM "Contacts" c WHERE c."walletUserId" = u.id))
      ORDER BY u.name`,
    { replacements: { companyId, team: team || [-1] }, type: QueryTypes.SELECT }
  );
  if (team) return { sellers: rows, withoutOwner: 0 };
  const [{ none }] = (await sequelize.query(
    `SELECT COUNT(*)::int AS none FROM "Contacts" c
      WHERE c."companyId" = :companyId AND c."walletUserId" IS NULL
        AND EXISTS (SELECT 1 FROM "StoreVisits" sv WHERE sv."contactId" = c.id)`,
    { replacements: { companyId }, type: QueryTypes.SELECT }
  )) as any[];
  return { sellers: rows, withoutOwner: none };
}

/** Transfere clientes (lista ou carteira inteira) para outro vendedor. Só gerente. */
export async function transferWallet(
  companyId: number,
  viewer: User,
  body: { contactIds?: any[]; fromUserId?: any; toUserId?: any }
): Promise<{ moved: number }> {
  const access = await getAccess(viewer.id);
  if (!can(access, "team.reassign"))
    throw new AppError("ERR_NO_PERMISSION", 403);
  const toUserId = body.toUserId ? Number(body.toUserId) : null;
  // Gerente: só entre pessoas do setor, e só clientes que ele enxerga.
  if (
    (toUserId && !isTeammate(access, toUserId)) ||
    (body.fromUserId && !isTeammate(access, Number(body.fromUserId)))
  )
    throw new AppError("ERR_NO_PERMISSION", 403);
  if (toUserId) {
    const to = await User.findOne({ where: { id: toUserId, companyId } });
    if (!to) throw new AppError("ERR_WALLET_USER_NOT_FOUND", 404);
  }
  const where: any = {
    companyId,
    [Op.and]: asWhere(contactSql(access, `"Contacts"`))
  };
  if (Array.isArray(body.contactIds) && body.contactIds.length) {
    where.id = { [Op.in]: body.contactIds.map(Number).filter(Boolean) };
  } else if (body.fromUserId) {
    where.walletUserId = Number(body.fromUserId);
  } else {
    throw new AppError("ERR_WALLET_NOTHING_TO_TRANSFER", 400);
  }
  const [moved] = await Contact.update(
    { walletUserId: toUserId, walletAssignedAt: toUserId ? new Date() : null },
    { where }
  );
  logger.info(
    `[Carteira] ${viewer.name} transferiu ${moved} cliente(s) para ${toUserId || "sem dono"}`
  );
  return { moved };
}

/** Dono de um contato (para o painel do contato e a recepção). */
export async function contactOwnerInfo(companyId: number, contactId: number) {
  const contact = await Contact.findOne({
    where: { id: contactId, companyId }
  });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const owner = await getOwner(contact);
  return {
    contactId: contact.id,
    owner: owner ? { id: owner.id, name: owner.name } : null,
    since: contact.walletAssignedAt
  };
}

export const userAttrs = SAFE_USER;
