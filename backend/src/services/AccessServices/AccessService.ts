import { literal, QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import AccessRole from "../../models/AccessRole";
import Queue from "../../models/Queue";
import User from "../../models/User";
import { ALL_PERMISSIONS, DEFAULT_ROLES, Scope } from "./permissions";

/**
 * Quem pode ver e fazer o quê (22/12/2026). Este é o único lugar que decide o
 * alcance: as listas usam os filtros *Sql e as rotas por id usam canSee*.
 *
 * Os ids vão direto no SQL porque são sempre números vindos do banco.
 */
export interface Access {
  userId: number;
  companyId: number;
  admin: boolean;
  super: boolean;
  roleId: number | null;
  roleKey: string | null;
  roleName: string;
  scope: Scope;
  permissions: Set<string>;
  isSeller: boolean;
  isReception: boolean;
  sectorIds: number[];
  myQueueIds: number[]; // filas do próprio usuário
  queueIds: number[]; // filas dos setores
  pipelineIds: number[]; // funis dos setores
  whatsappIds: number[]; // conexões dos setores
  teamIds: number[]; // pessoas dos setores (sempre inclui ele)
}

const TTL_MS = 15000;
const cache = new Map<number, { at: number; access: Access }>();

/** Limpa o cache: mudou usuário, perfil ou setor. */
export const invalidateAccess = (): void => cache.clear();

// ------------------------------------------------------------ perfis prontos

const seeded = new Set<number>();

/** Garante os perfis prontos da empresa (não recria nem altera os editados). */
export async function ensureDefaultRoles(companyId: number): Promise<void> {
  if (seeded.has(companyId)) return;
  const now = new Date();
  await sequelize.query(
    `INSERT INTO "AccessRoles" ("companyId", key, name, scope, permissions, "createdAt", "updatedAt")
     VALUES ${DEFAULT_ROLES.map((_, i) => `(:companyId, :k${i}, :n${i}, :s${i}, :p${i}::jsonb, :now, :now)`).join(", ")}
     ON CONFLICT ("companyId", key) DO NOTHING`,
    {
      replacements: DEFAULT_ROLES.reduce(
        (acc: any, r, i) => ({
          ...acc,
          [`k${i}`]: r.key,
          [`n${i}`]: r.name,
          [`s${i}`]: r.scope,
          [`p${i}`]: JSON.stringify(r.permissions)
        }),
        { companyId, now }
      ),
      type: QueryTypes.INSERT
    }
  );
  seeded.add(companyId);
}

/** Perfil do usuário; quem ainda não tem recebe o que combina com ele. */
export async function roleOf(user: User): Promise<AccessRole | null> {
  await ensureDefaultRoles(user.companyId);
  const isAdmin = user.profile === "admin";
  const current = user.roleId
    ? await AccessRole.findOne({
        where: { id: user.roleId, companyId: user.companyId }
      })
    : null;
  if (current && (current.key === "admin") === isAdmin) return current;
  const key = isAdmin
    ? "admin"
    : user.isReception
      ? "reception"
      : user.isSeller
        ? "seller"
        : "agent";
  const role = await AccessRole.findOne({
    where: { companyId: user.companyId, key }
  });
  if (role) await User.update({ roleId: role.id }, { where: { id: user.id } });
  return role;
}

// -------------------------------------------------------------------- acesso

const ids = (rows: any[], col: string): number[] =>
  Array.from(new Set(rows.map(r => Number(r[col])).filter(Boolean)));

export async function getAccess(userId: number): Promise<Access> {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.access;

  const user = await User.findByPk(userId, {
    include: [{ model: Queue, as: "queues", attributes: ["id"] }]
  });
  if (!user) throw new AppError("ERR_UNAUTHORIZED", 401);
  const role = await roleOf(user);
  const admin = user.profile === "admin";

  const sectorIds = ids(
    await sequelize.query(
      `SELECT su."sectorId" FROM "SectorUsers" su
         JOIN "Sectors" s ON s.id = su."sectorId"
        WHERE su."userId" = :userId AND s."companyId" = :companyId`,
      {
        replacements: { userId, companyId: user.companyId },
        type: QueryTypes.SELECT
      }
    ),
    "sectorId"
  );
  const linked = async (table: string, column: string): Promise<number[]> =>
    sectorIds.length
      ? ids(
          await sequelize.query(
            `SELECT "${column}" FROM "${table}" WHERE "sectorId" IN (:sectorIds)`,
            { replacements: { sectorIds }, type: QueryTypes.SELECT }
          ),
          column
        )
      : [];
  const [queueIds, pipelineIds, whatsappIds, team] = await Promise.all([
    linked("SectorQueues", "queueId"),
    linked("SectorPipelines", "pipelineId"),
    linked("SectorWhatsapps", "whatsappId"),
    linked("SectorUsers", "userId")
  ]);

  const access: Access = {
    userId: user.id,
    companyId: user.companyId,
    admin,
    super: !!user.super,
    roleId: role?.id || null,
    roleKey: role?.key || null,
    roleName: role?.name || (admin ? "Administrador" : "Atendente"),
    scope: admin ? "company" : ((role?.scope as Scope) || "own"),
    permissions: new Set(admin ? ALL_PERMISSIONS : role?.permissions || []),
    isSeller: !!user.isSeller,
    isReception: !!user.isReception,
    sectorIds,
    myQueueIds: (user.queues || []).map(q => q.id),
    queueIds,
    pipelineIds,
    whatsappIds,
    teamIds: Array.from(new Set([user.id, ...team]))
  };
  cache.set(userId, { at: Date.now(), access });
  return access;
}

export const can = (a: Access, ...permissions: string[]): boolean =>
  a.admin || permissions.some(p => a.permissions.has(p));

export const seesAll = (a: Access): boolean => a.admin || a.scope === "company";

/** O que a tela precisa saber sobre o acesso do usuário. */
export const publicAccess = (a: Access) => ({
  roleId: a.roleId,
  roleKey: a.roleKey,
  roleName: a.roleName,
  scope: a.scope,
  permissions: Array.from(a.permissions),
  sectorIds: a.sectorIds,
  pipelineIds: a.pipelineIds,
  whatsappIds: a.whatsappIds,
  teamIds: a.teamIds
});

// ------------------------------------------------------------- filtros (SQL)

const list = (values: number[]): string =>
  `(${values.length ? values.map(Number).join(",") : "-1"})`;

/** Conversas que aparecem na lista (null = todas). `t` = apelido da tabela. */
export function ticketSql(a: Access, t = `"Ticket"`): string | null {
  if (seesAll(a)) return null;
  const own = `(${t}."userId" = ${a.userId} OR (${t}.status = 'pending' AND ${t}."userId" IS NULL AND ${t}."queueId" IN ${list(a.myQueueIds)}))`;
  if (a.scope !== "sector") return own;
  return `(${own} OR ${t}."queueId" IN ${list(a.queueIds)} OR (${t}."queueId" IS NULL AND ${t}."userId" IN ${list(a.teamIds)}))`;
}

/** Conversas que ele pode abrir: as da lista, as sem dono das filas dele e as
 *  dos clientes da carteira dele. */
function openTicketSql(a: Access, t: string): string | null {
  const base = ticketSql(a, t);
  if (!base) return null;
  return `(${base} OR (${t}."userId" IS NULL AND ${t}."queueId" IN ${list(a.myQueueIds)})
    OR EXISTS (SELECT 1 FROM "Contacts" wc WHERE wc.id = ${t}."contactId" AND wc."walletUserId" IN ${list(a.scope === "sector" ? a.teamIds : [a.userId])}))`;
}

export function dealSql(a: Access, d = `"CrmDeal"`): string | null {
  if (seesAll(a)) return null;
  // Negócio sem responsável (criado pela IA, por exemplo) aparece para o dono
  // do cliente ou para quem atende a conversa, para não ficar esquecido.
  const own = `(${d}."userId" = ${a.userId} OR (${d}."userId" IS NULL AND (
      EXISTS (SELECT 1 FROM "Contacts" dc WHERE dc.id = ${d}."contactId" AND dc."walletUserId" = ${a.userId})
      OR EXISTS (SELECT 1 FROM "Tickets" dt WHERE dt.id = ${d}."ticketId" AND dt."userId" = ${a.userId}))))`;
  if (a.scope !== "sector") return own;
  return `(${own} OR ${d}."pipelineId" IN ${list(a.pipelineIds)})`;
}

export function contactSql(a: Access, c = `"Contact"`): string | null {
  if (seesAll(a)) return null;
  const owners = list(a.scope === "sector" ? a.teamIds : [a.userId]);
  return `(${c}."walletUserId" IN ${owners} OR ${c}."createdBy" IN ${owners}
    OR EXISTS (SELECT 1 FROM "Tickets" ct WHERE ct."contactId" = ${c}.id AND ${openTicketSql(a, "ct")})
    OR EXISTS (SELECT 1 FROM "CrmDeals" cd WHERE cd."contactId" = ${c}.id AND ${dealSql(a, "cd")})
    OR EXISTS (SELECT 1 FROM "Appointments" ca WHERE ca."contactId" = ${c}.id AND ca."staffUserId" IN ${owners}))`;
}

/** Agenda e tarefas: pela pessoa responsável (ou pelo cliente dela). */
export function byPersonSql(
  a: Access,
  alias: string,
  columns: string[]
): string | null {
  if (seesAll(a)) return null;
  const people = list(a.scope === "sector" ? a.teamIds : [a.userId]);
  return `(${columns.map(col => `${alias}."${col}" IN ${people}`).join(" OR ")}
    OR EXISTS (SELECT 1 FROM "Contacts" pc WHERE pc.id = ${alias}."contactId" AND pc."walletUserId" IN ${people}))`;
}

/**
 * Campanhas e listas: só o alcance por setor restringe (as das conexões do
 * setor ou criadas pela equipe). Quem não é de setor, como o Marketing, cuida
 * de todas.
 */
export function campaignSql(a: Access, c = `"Campaign"`): string | null {
  if (a.admin || a.scope !== "sector") return null;
  return `(${c}."createdBy" IN ${list(a.teamIds)} OR ${c}."whatsappId" IN ${list(a.whatsappIds)})`;
}
export function contactListSql(a: Access, l = `"ContactList"`): string | null {
  if (a.admin || a.scope !== "sector") return null;
  return `${l}."createdBy" IN ${list(a.teamIds)}`;
}

/** Condição pronta para o `where` do Sequelize (vazio quando vê tudo). */
export const asWhere = (sql: string | null): any[] =>
  sql ? [literal(sql)] : [];

// ------------------------------------------------------------- pode ver este?

const visible = async (
  a: Access,
  table: string,
  id: number,
  sql: string | null
): Promise<boolean> => {
  const rows: any[] = await sequelize.query(
    `SELECT 1 FROM "${table}" x WHERE x.id = :id AND x."companyId" = :companyId ${sql ? `AND ${sql}` : ""} LIMIT 1`,
    { replacements: { id, companyId: a.companyId }, type: QueryTypes.SELECT }
  );
  return rows.length > 0;
};

export const canSeeTicket = (a: Access, id: number) =>
  visible(a, "Tickets", id, openTicketSql(a, "x"));
export const canSeeDeal = (a: Access, id: number) =>
  visible(a, "CrmDeals", id, dealSql(a, "x"));
export const canSeeContact = (a: Access, id: number) =>
  visible(a, "Contacts", id, contactSql(a, "x"));
export const canSeeCampaign = (a: Access, id: number) =>
  visible(a, "Campaigns", id, campaignSql(a, "x"));
export const canSeeContactList = (a: Access, id: number) =>
  visible(a, "ContactLists", id, contactListSql(a, "x"));
export const canSeeTask = (a: Access, id: number) =>
  visible(a, "CrmTasks", id, byPersonSql(a, "x", ["assigneeId", "createdBy"]));
export const canSeeAppointment = (a: Access, id: number) =>
  visible(a, "Appointments", id, byPersonSql(a, "x", ["staffUserId", "createdBy"]));

/** Registro da mesma empresa (para rotas que recebem id solto). */
export const sameCompany = (a: Access, table: string, id: number) =>
  visible(a, table, id, null);

/** Pode passar algo para esta pessoa? Fora da empresa, nunca. */
export const isTeammate = (a: Access, userId: number): boolean =>
  seesAll(a) || a.teamIds.includes(Number(userId));
