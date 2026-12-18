import * as Yup from "yup";

import AppError from "../../errors/AppError";
import ShowUserService from "./ShowUserService";
import Company from "../../models/Company";
import User from "../../models/User";

interface UserData {
  email?: string;
  password?: string;
  name?: string;
  profile?: string;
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

  if (
    !requestUser.super &&
    +userId !== requestUser.id &&
    (user.companyId !== requestUser.companyId ||
      requestUser.profile !== "admin")
  ) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  const schema = Yup.object().shape({
    name: Yup.string().min(2),
    email: Yup.string().email(),
    profile: Yup.string(),
    password: Yup.string()
  });

  const { email, password, profile, name, queueIds = [] } = userData;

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
  if (requestUser.profile === "admin") {
    if (userData.isSeller !== undefined) extra.isSeller = !!userData.isSeller;
    if (userData.isReception !== undefined) extra.isReception = !!userData.isReception;
    if (userData.isSupport !== undefined) extra.isSupport = !!userData.isSupport;
    await user.update({
      email,
      password,
      profile,
      name,
      ...extra
    });
    await user.$set("queues", queueIds);
  } else {
    await user.update({
      email,
      password,
      name,
      ...extra
    });
  }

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
    companyId: user.companyId,
    company,
    queues: user.queues
  };

  return serializedUser;
};

export default UpdateUserService;
