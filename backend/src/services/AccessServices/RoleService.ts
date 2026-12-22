import { QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import AccessRole from "../../models/AccessRole";
import User from "../../models/User";
import {
  Access,
  ensureDefaultRoles,
  invalidateAccess,
  seesAll
} from "./AccessService";
import { sectorsByUser } from "./SectorService";
import { ALL_PERMISSIONS, LEADER_PERMISSIONS, SCOPES } from "./permissions";

/** Perfis de acesso da empresa (22/12/2026). */

const isLeader = (r: AccessRole): boolean =>
  r.key === "admin" ||
  r.scope !== "own" ||
  (r.permissions || []).some(p => LEADER_PERMISSIONS.includes(p));

/** O gerente só entrega perfis de equipe, e nunca com mais poder que o dele. */
export const canGrantRole = (a: Access, r: AccessRole): boolean =>
  a.admin ||
  (!isLeader(r) && (r.permissions || []).every(p => a.permissions.has(p)));

export async function listRoles(a: Access): Promise<any[]> {
  await ensureDefaultRoles(a.companyId);
  const [roles, counts] = await Promise.all([
    AccessRole.findAll({
      where: { companyId: a.companyId },
      order: [["id", "ASC"]]
    }),
    sequelize.query(
      `SELECT "roleId", COUNT(*)::int AS n FROM "Users" WHERE "companyId" = :companyId GROUP BY 1`,
      { replacements: { companyId: a.companyId }, type: QueryTypes.SELECT }
    ) as Promise<any[]>
  ]);
  return roles.map(r => ({
    id: r.id,
    key: r.key,
    name: r.name,
    scope: r.scope,
    permissions: r.key === "admin" ? ALL_PERMISSIONS : r.permissions || [],
    users: counts.find(c => c.roleId === r.id)?.n || 0,
    canGrant: canGrantRole(a, r)
  }));
}

export async function saveRole(
  a: Access,
  id: number | null,
  data: any
): Promise<any> {
  const role = id
    ? await AccessRole.findOne({ where: { id, companyId: a.companyId } })
    : null;
  if (id && !role) throw new AppError("ERR_ROLE_NOT_FOUND", 404);
  // O admin tem sempre tudo: senão a empresa poderia se trancar para fora.
  if (role?.key === "admin") throw new AppError("ERR_ROLE_ADMIN_LOCKED", 400);
  const name = String(data?.name || "")
    .trim()
    .slice(0, 40);
  if (name.length < 2) throw new AppError("ERR_ROLE_NAME_REQUIRED", 400);
  if (!SCOPES.includes(data?.scope)) {
    throw new AppError("ERR_ROLE_SCOPE_INVALID", 400);
  }
  const values = {
    name,
    scope: data.scope,
    permissions: ALL_PERMISSIONS.filter(p =>
      (Array.isArray(data.permissions) ? data.permissions : []).includes(p)
    )
  };
  const saved = role
    ? await role.update(values)
    : await AccessRole.create({ ...values, companyId: a.companyId });
  invalidateAccess();
  return (await listRoles(a)).find(r => r.id === saved.id);
}

export async function deleteRole(a: Access, id: number): Promise<void> {
  const role = await AccessRole.findOne({
    where: { id, companyId: a.companyId }
  });
  if (!role) throw new AppError("ERR_ROLE_NOT_FOUND", 404);
  if (role.key) throw new AppError("ERR_ROLE_DEFAULT_LOCKED", 400);
  if (await User.count({ where: { roleId: id } })) {
    throw new AppError("ERR_ROLE_IN_USE", 400);
  }
  await role.destroy();
  invalidateAccess();
}

/**
 * Confere o que veio no cadastro de usuário e devolve o que pode ser gravado.
 * `target`: o usuário editado (null ao criar).
 */
export async function resolveUserAccess(
  a: Access,
  companyId: number,
  data: any,
  target: User | null
): Promise<{
  roleId?: number;
  profile?: string;
  sectorIds?: number[];
  queueIds?: number[];
}> {
  const out: any = {};
  const sameCompany = companyId === a.companyId;
  await ensureDefaultRoles(companyId);

  let role: AccessRole | null = null;
  if (data.roleId) {
    role = await AccessRole.findOne({
      where: { id: Number(data.roleId) || 0, companyId }
    });
    if (!role) throw new AppError("ERR_ROLE_NOT_FOUND", 404);
  } else if (data.profile && (!target || data.profile !== target.profile)) {
    // telas antigas e o cadastro de empresas mandam só "admin"/"user"
    const key = data.profile === "admin" ? "admin" : "agent";
    role = await AccessRole.findOne({ where: { companyId, key } });
  }
  if (role && role.id !== target?.roleId) {
    if (!canGrantRole(a, role)) throw new AppError("ERR_NO_PERMISSION", 403);
    out.roleId = role.id;
    out.profile = role.key === "admin" ? "admin" : "user";
  }

  if (!a.admin && !(a.super && !sameCompany)) {
    // Gerente: a pessoa entra em algum setor dele, com filas do setor.
    const ids = (v: any) => (Array.isArray(v) ? v : []).map(Number);
    if (data.sectorIds !== undefined || !target) {
      const wanted = ids(data.sectorIds).filter(id => a.sectorIds.includes(id));
      if (!seesAll(a) && !wanted.length) {
        throw new AppError("ERR_USER_SECTOR_REQUIRED", 400);
      }
      // Setores que ele não gerencia ficam como estão.
      const others = target
        ? ((await sectorsByUser(companyId))[target.id] || []).filter(
            id => !a.sectorIds.includes(id)
          )
        : [];
      out.sectorIds = seesAll(a) ? ids(data.sectorIds) : wanted.concat(others);
    }
    if (data.queueIds !== undefined && !seesAll(a)) {
      const allowed = [...a.queueIds, ...a.myQueueIds];
      const kept = (target?.queues || [])
        .map(q => q.id)
        .filter(id => !allowed.includes(id));
      out.queueIds = kept.concat(
        ids(data.queueIds).filter(id => allowed.includes(id))
      );
    }
  } else if (data.sectorIds !== undefined) {
    out.sectorIds = data.sectorIds;
  }
  return out;
}

/** Pode editar este usuário? Gerente: só gente do setor que não seja líder. */
export async function canEditUser(a: Access, target: User): Promise<boolean> {
  if (a.super || (a.admin && target.companyId === a.companyId)) return true;
  if (target.companyId !== a.companyId || !a.permissions.has("users.manage")) {
    return false;
  }
  if (!seesAll(a) && !a.teamIds.includes(target.id)) return false;
  if (target.profile === "admin") return false;
  const role = target.roleId ? await AccessRole.findByPk(target.roleId) : null;
  return !role || canGrantRole(a, role);
}
