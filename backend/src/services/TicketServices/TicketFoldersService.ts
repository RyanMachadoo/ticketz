import { Op, QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import Queue from "../../models/Queue";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import ShowUserService from "../UserServices/ShowUserService";
import {
  getAccess,
  seesAll,
  ticketSql
} from "../AccessServices/AccessService";

/**
 * Pastas da tela de conversas (17/12/2026, validado com o Ryan).
 *
 * Contadores = conversas abertas (atendendo + aguardando) e quantas delas têm
 * mensagens não lidas. A visibilidade é a MESMA da lista de conversas:
 *  - alcance total (admin): a empresa inteira;
 *  - alcance por setor (gerente): as dos setores dele;
 *  - só o dele: as dele + as aguardando, sem dono, das filas dele.
 * Admin e gerente recebem a pasta por atendente.
 */

type Counter = { total: number; unread: number };

const emptyCounter = (): Counter => ({ total: 0, unread: 0 });

const add = (c: Counter, n: number, unread: boolean) => {
  c.total += n;
  if (unread) c.unread += n;
};

const toMinutes = (raw: string, fallback: number): number => {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const ticketFolders = async (companyId: number, userId: number) => {
  const user = await ShowUserService(userId);
  const access = await getAccess(userId);
  const isAdmin = seesAll(access);
  // Gerente de setor também recebe as pastas por atendente (os da equipe).
  const lead = !isAdmin && access.scope === "sector";
  const myQueueIds = (user.queues || []).map(q => q.id);

  const [groupsTab, ignoreGroups, waitYellow, waitRed] = await Promise.all([
    GetCompanySetting(companyId, "groupsTab", "disabled"),
    GetCompanySetting(companyId, "CheckMsgIsGroup", "enabled"),
    GetCompanySetting(companyId, "waitYellowMinutes", "5"),
    GetCompanySetting(companyId, "waitRedMinutes", "15")
  ]);
  const splitGroups = groupsTab === "enabled";

  const sql = ticketSql(access, "t");
  const visibility = sql ? `AND ${sql}` : "";

  const rows: any[] = await sequelize.query(
    `SELECT t."whatsappId", t."queueId", t."userId", t.status,
            COALESCE(t."isGroup", false) AS "isGroup",
            (t."unreadMessages" > 0) AS unread,
            COUNT(*)::int AS n
       FROM "Tickets" t
      WHERE t."companyId" = :companyId
        AND t.status IN ('open', 'pending')
        ${visibility}
      GROUP BY 1, 2, 3, 4, 5, 6`,
    {
      replacements: { companyId },
      type: QueryTypes.SELECT
    }
  );

  const counts = {
    mine: emptyCounter(),
    pending: emptyCounter(),
    all: emptyCounter(),
    groups: emptyCounter(),
    byConnection: {} as Record<string, Counter>,
    byQueue: {} as Record<string, Counter>,
    byUser: {} as Record<string, Counter>
  };

  const bucket = (map: Record<string, Counter>, key: string) => {
    if (!map[key]) map[key] = emptyCounter();
    return map[key];
  };

  rows.forEach(r => {
    const n = Number(r.n) || 0;
    const unread = !!r.unread;
    if (splitGroups && r.isGroup) {
      add(counts.groups, n, unread);
      return;
    }
    add(counts.all, n, unread);
    if (r.status === "pending") add(counts.pending, n, unread);
    if (r.status === "open" && Number(r.userId) === Number(userId)) {
      add(counts.mine, n, unread);
    }
    if (r.whatsappId)
      add(bucket(counts.byConnection, String(r.whatsappId)), n, unread);
    add(
      bucket(counts.byQueue, r.queueId ? String(r.queueId) : "none"),
      n,
      unread
    );
    if ((isAdmin || lead) && r.userId)
      add(bucket(counts.byUser, String(r.userId)), n, unread);
  });

  const [connections, queues, users] = await Promise.all([
    Whatsapp.findAll({
      where: {
        companyId,
        ...(lead && access.whatsappIds.length
          ? { id: { [Op.in]: access.whatsappIds } }
          : {})
      },
      attributes: ["id", "name", "status"],
      order: [["name", "ASC"]]
    }),
    isAdmin
      ? Queue.findAll({
          where: { companyId },
          attributes: ["id", "name", "color"],
          order: [["name", "ASC"]]
        })
      : lead
        ? Queue.findAll({
            where: {
              companyId,
              id: { [Op.in]: [...access.queueIds, ...myQueueIds] }
            },
            attributes: ["id", "name", "color"],
            order: [["name", "ASC"]]
          })
        : Promise.resolve(user.queues || []),
    isAdmin || lead
      ? User.findAll({
          where: isAdmin
            ? { companyId }
            : { companyId, id: { [Op.in]: access.teamIds } },
          attributes: ["id", "name"],
          order: [["name", "ASC"]]
        })
      : Promise.resolve([])
  ]);

  if (!isAdmin && !lead) counts.byUser = {};

  const yellow = toMinutes(waitYellow, 5);
  const red = Math.max(toMinutes(waitRed, 15), yellow);

  return {
    isAdmin,
    splitGroups,
    groupsEnabled: splitGroups && ignoreGroups === "disabled",
    waitThresholds: { yellow, red },
    connections: connections.map(c => ({
      id: c.id,
      name: c.name,
      status: c.status
    })),
    queues: (queues as Queue[]).map(q => ({
      id: q.id,
      name: q.name,
      color: q.color
    })),
    users: (users as User[]).map(u => ({ id: u.id, name: u.name })),
    myQueueIds,
    counts
  };
};

/* ------------------------------------------------------------------ */
/* Visões salvas (ficam na conta do usuário)                           */
/* ------------------------------------------------------------------ */

const FOLDER_TYPES = [
  "mine",
  "pending",
  "all",
  "connection",
  "queue",
  "user",
  "closed",
  "groups"
];
const MAX_VIEWS = 20;

export type TicketView = {
  id: string;
  name: string;
  folder: { type: string; id: number | "none" | null };
  status: "all" | "open" | "pending";
  tags: number[];
  unreadOnly: boolean;
  sort: "recent" | "wait";
};

const sanitizeView = (raw: any, index: number): TicketView | null => {
  if (!raw || typeof raw !== "object") return null;
  const name = String(raw.name || "")
    .trim()
    .slice(0, 40);
  if (!name) return null;
  const type = FOLDER_TYPES.includes(raw.folder?.type)
    ? raw.folder.type
    : "all";
  let folderId: number | "none" | null = null;
  if (["connection", "queue", "user"].includes(type)) {
    if (type === "queue" && raw.folder?.id === "none") folderId = "none";
    else {
      const n = Number(raw.folder?.id);
      if (!Number.isInteger(n) || n <= 0) return null;
      folderId = n;
    }
  }
  const tags = (Array.isArray(raw.tags) ? raw.tags : [])
    .map(Number)
    .filter((n: number) => Number.isInteger(n) && n > 0)
    .slice(0, 20);
  return {
    id:
      String(raw.id || "")
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 40) || `v${Date.now()}${index}`,
    name,
    folder: { type, id: folderId },
    status: ["open", "pending"].includes(raw.status) ? raw.status : "all",
    tags,
    unreadOnly: !!raw.unreadOnly,
    sort: raw.sort === "wait" ? "wait" : "recent"
  };
};

export const getTicketViews = async (userId: number): Promise<TicketView[]> => {
  const user = await User.findByPk(userId, {
    attributes: ["id", "ticketViews"]
  });
  if (!user) throw new AppError("ERR_NO_USER_FOUND", 404);
  return Array.isArray(user.ticketViews) ? user.ticketViews : [];
};

export const saveTicketViews = async (
  userId: number,
  views: any
): Promise<TicketView[]> => {
  if (!Array.isArray(views))
    throw new AppError("ERR_TICKET_VIEWS_INVALID", 400);
  if (views.length > MAX_VIEWS)
    throw new AppError("ERR_TICKET_VIEWS_LIMIT", 400);
  const seen = new Set<string>();
  const clean = (
    views.map((v, i) => sanitizeView(v, i)).filter(Boolean) as TicketView[]
  ).filter(v => {
    if (seen.has(v.id)) return false;
    seen.add(v.id);
    return true;
  });
  const user = await User.findByPk(userId, { attributes: ["id"] });
  if (!user) throw new AppError("ERR_NO_USER_FOUND", 404);
  await User.update({ ticketViews: clean }, { where: { id: userId } });
  return clean;
};
