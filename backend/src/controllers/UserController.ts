import { Request, Response } from "express";
import { getIO } from "../libs/socket";

import AppError from "../errors/AppError";
import { notifyAccessChange } from "./AccessController";
import {
  can,
  invalidateAccess,
  seesAll
} from "../services/AccessServices/AccessService";
import {
  canEditUser,
  listRoles,
  resolveUserAccess
} from "../services/AccessServices/RoleService";
import {
  sectorsByUser,
  setUserSectors
} from "../services/AccessServices/SectorService";

import CreateUserService from "../services/UserServices/CreateUserService";
import ListUsersService from "../services/UserServices/ListUsersService";
import UpdateUserService from "../services/UserServices/UpdateUserService";
import ShowUserService from "../services/UserServices/ShowUserService";
import DeleteUserService from "../services/UserServices/DeleteUserService";
import SimpleListService from "../services/UserServices/SimpleListService";
import User from "../models/User";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

type ListQueryParams = {
  companyId: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;
  const { companyId, profile } = req.user;

  // manage=1: tela de Usuários (admin: todos; gerente: a equipe dele). Sem
  // isso é só a lista de nomes, para escolher para quem transferir.
  const { access } = req;
  const manage = req.query.manage === "1" && can(access, "users.manage");
  const { users, count, hasMore } = await ListUsersService({
    searchParam,
    pageNumber,
    companyId,
    profile,
    onlyIds: manage && !seesAll(access) ? access.teamIds : null
  });
  if (!manage && !access.admin) {
    return res.json({
      users: users.map(u => ({ id: u.id, name: u.name, queues: u.queues })),
      count,
      hasMore
    });
  }
  const [sectors, roles] = await Promise.all([
    sectorsByUser(companyId),
    listRoles(access)
  ]);
  const list = await Promise.all(
    users.map(async u => ({
      ...(u.toJSON() as any),
      sectorIds: sectors[u.id] || [],
      roleName: roles.find(r => r.id === u.roleId)?.name || null,
      canEdit: u.id === access.userId || (await canEditUser(access, u))
    }))
  );

  return res.json({ users: list, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const {
    email,
    password,
    name,
    profile,
    companyId: bodyCompanyId,
    queueIds,
    whatsappNumber,
    isSeller,
    isReception,
    isSupport
  } = req.body;
  let userCompanyId: number | null = null;

  let requestUser: User = null;

  if (req.user !== undefined) {
    const { companyId: cId } = req.user;
    userCompanyId = cId;
    requestUser = await User.findByPk(req.user.id);
  }

  const newUserCompanyId = bodyCompanyId || userCompanyId;

  if (!can(req.access, "users.manage")) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  } else if (newUserCompanyId !== req.user?.companyId && !requestUser?.super) {
    throw new AppError("ERR_NO_SUPER", 403);
  }

  const granted = await resolveUserAccess(
    req.access,
    Number(newUserCompanyId),
    { ...req.body, profile: profile || "user" },
    null
  );
  const user = await CreateUserService({
    email,
    password,
    name,
    profile: granted.profile || "user",
    roleId: granted.roleId,
    companyId: newUserCompanyId,
    queueIds: granted.queueIds || queueIds,
    whatsappNumber,
    isSeller,
    isReception,
    isSupport
  });
  if (granted.sectorIds) {
    await setUserSectors(Number(newUserCompanyId), user.id, granted.sectorIds);
  }
  invalidateAccess();

  const io = getIO();
  io.to(`company-${userCompanyId}-mainchannel`).emit(`company-${userCompanyId}-user`, {
    action: "create",
    user
  });

  return res.status(200).json(user);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { userId } = req.params;

  const user = await ShowUserService(userId, req.user.id);
  const self = user.id === req.access.userId;
  if (!self && !(await canEditUser(req.access, user))) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  return res.status(200).json({
    ...(user.toJSON() as any),
    sectorIds: (await sectorsByUser(user.companyId))[user.id] || []
  });
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id: requestUserId, companyId } = req.user;
  const { userId } = req.params;
  const userData = req.body;

  const user = await UpdateUserService({
    userData,
    userId,
    requestUserId: +requestUserId
  });
  await notifyAccessChange(companyId);

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(`company-${companyId}-user`, {
    action: "update",
    user
  });

  return res.status(200).json(user);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { userId } = req.params;
  const { companyId } = req.user;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  if (Number(userId) === 1) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  await DeleteUserService(userId, req.user.id);

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(`company-${companyId}-user`, {
    action: "delete",
    userId
  });

  return res.status(200).json({ message: "User deleted" });
};

export const list = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.query;
  const { companyId: userCompanyId } = req.user;

  if (!req.user.isSuper && companyId && +companyId !== userCompanyId) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  const users = await SimpleListService({
    companyId: companyId ? +companyId : userCompanyId
  });

  return res.status(200).json(users);
};
