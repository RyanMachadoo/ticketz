import { Request, Response } from "express";
import AppError from "../errors/AppError";
import { getIO, refreshAccessRooms } from "../libs/socket";
import {
  deleteRole,
  listRoles,
  saveRole
} from "../services/AccessServices/RoleService";
import {
  deleteSector,
  listSectors,
  saveSector
} from "../services/AccessServices/SectorService";
import { PERMISSION_GROUPS } from "../services/AccessServices/permissions";

/** Perfis e setores (22/12/2026). Ver: quem cadastra equipe. Mudar: admin. */

const admin = (req: Request): void => {
  if (!req.access?.admin) throw new AppError("ERR_NO_PERMISSION", 403);
};

/** Quem está online recarrega o próprio acesso. */
export const notifyAccessChange = async (companyId: number): Promise<void> => {
  await refreshAccessRooms(companyId);
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit(`company-${companyId}-access`, { action: "refresh" });
  } catch (e) {
    // sem tempo real: vale no próximo carregamento
  }
};

export const catalog = async (_req: Request, res: Response): Promise<Response> =>
  res.json({ groups: PERMISSION_GROUPS });

export const roles = async (req: Request, res: Response): Promise<Response> =>
  res.json(await listRoles(req.access));

export const storeRole = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  const id = req.params.roleId ? Number(req.params.roleId) || -1 : null;
  const role = await saveRole(req.access, id, req.body || {});
  await notifyAccessChange(req.access.companyId);
  return res.json(role);
};

export const removeRole = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  await deleteRole(req.access, Number(req.params.roleId) || 0);
  return res.json({ ok: true });
};

export const sectors = async (req: Request, res: Response): Promise<Response> =>
  res.json(await listSectors(req.access));

export const storeSector = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  const id = req.params.sectorId ? Number(req.params.sectorId) || -1 : null;
  const sector = await saveSector(req.access, id, req.body || {});
  await notifyAccessChange(req.access.companyId);
  return res.json(sector);
};

export const removeSector = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  await deleteSector(req.access, Number(req.params.sectorId) || 0);
  await notifyAccessChange(req.access.companyId);
  return res.json({ ok: true });
};
