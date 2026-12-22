import * as Yup from "yup";

import AppError from "../../errors/AppError";
import ShowUserService from "./ShowUserService";
import Company from "../../models/Company";
import User from "../../models/User";
import {
  getAccess,
  invalidateAccess,
  publicAccess
} from "../AccessServices/AccessService";
import { canEditUser, resolveUserAccess } from "../AccessServices/RoleService";
import { setUserSectors } from "../AccessServices/SectorService";

interface UserData {
  email?: string;
  password?: string;
  name?: string;
  profile?: string;
  roleId?: number;
  sectorIds?: number[];
  companyId?: number;
  queueIds?: number[];
  whatsappNumber?: string;
  isSeller?: boolean;
  isReception?: boolean;
  isSupport?: boolean;
}

interface Request {
  userData: UserData;
  userId: string | number;
  requestUserId: number;
}

interface Response {
  id: number;
  name: string;
  email: string;
  profile: string;
}

const UpdateUserService = async ({
  userData,
  userId,
  requestUserId
}: Request): Promise<Response | undefined> => {
  const user = await ShowUserService(userId, requestUserId);

  const requestUser = await User.findByPk(requestUserId);

  // Perfis (22/12/2026): o admin edita todos; o gerente, a equipe dele; os
  // demais, só o próprio cadastro (sem mexer em perfil, setor e filas).
  const access = await getAccess(requestUserId);
  const manages = await canEditUser(access, user);
  if (+userId !== requestUser.id && !manages) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  const schema = Yup.object().shape({
    name: Yup.string().min(2),
    email: Yup.string().email(),
    profile: Yup.string(),
    password: Yup.string()
  });

  const { email, password, profile, name } = userData;

  try {
    await schema.validate({ email, password, profile, name });
  } catch (err: unknown) {
    throw new AppError((err as Error).message);
  }

  // Carteira/loja (16/12/2026): o próprio usuário pode trocar o WhatsApp;
  // vendedor/recepção só o admin define.
  const extra: any = {};
  if (userData.whatsappNumber !== undefined) {
    extra.whatsappNumber = String(userData.whatsappNumber || "").replace(/\D/g, "") || null;
  }
  if (manages) {
    const granted = await resolveUserAccess(
      access,
      user.companyId,
      userData,
      user
    );
    if (
      user.profile === "admin" &&
      granted.profile === "user" &&
      (await User.count({
        where: { companyId: user.companyId, profile: "admin" }
      })) < 2
    ) {
      throw new AppError("ERR_LAST_ADMIN", 400);
    }
    const queueIds = granted.queueIds || userData.queueIds;
    if (userData.isSeller !== undefined) extra.isSeller = !!userData.isSeller;
    if (userData.isReception !== undefined) extra.isReception = !!userData.isReception;
    if (userData.isSupport !== undefined) extra.isSupport = !!userData.isSupport;
    await user.update({
      email,
      password,
      name,
      ...(granted.roleId
        ? { roleId: granted.roleId, profile: granted.profile }
        : {}),
      ...extra
    });
    if (queueIds) await user.$set("queues", queueIds);
    if (granted.sectorIds) {
      await setUserSectors(user.companyId, user.id, granted.sectorIds);
    }
  } else {
    await user.update({
      email,
      password,
      name,
      ...extra
    });
  }

  invalidateAccess();
  await user.reload();

  const company = await Company.findByPk(user.companyId);

  const serializedUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    profile: user.profile,
    whatsappNumber: user.whatsappNumber,
    isSeller: user.isSeller,
    isReception: user.isReception,
    isSupport: user.isSupport,
    roleId: user.roleId,
    companyId: user.companyId,
    company,
    queues: user.queues,
    access: publicAccess(await getAccess(user.id))
  };

  return serializedUser;
};

export default UpdateUserService;
