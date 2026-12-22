import { verify } from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import AppError from "../errors/AppError";
import authConfig from "../config/auth";
import { getAccess } from "../services/AccessServices/AccessService";
import { authorizeRoute } from "../services/AccessServices/accessRules";

interface TokenPayload {
  id: string;
  username: string;
  profile: string;
  super: boolean;
  companyId: number;
  iat: number;
  exp: number;
}

const isAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (req?.user) {
    // previous middleware already authorized
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError("ERR_UNAUTHORIZED", 401, "debug");
  }

  const [, token] = authHeader.split(" ");

  try {
    const tokenData = verify(token, authConfig.secret) as TokenPayload;
    req.user = {
      id: tokenData.id,
      profile: tokenData.profile,
      isSuper: tokenData.super,
      companyId: tokenData.companyId
    };
    req.companyId = tokenData.companyId;
  } catch (err) {
    throw new AppError("ERR_SESSION_EXPIRED", 403, "debug");
  }

  // Perfis de acesso (22/12/2026): o perfil vem do banco, e não do token, para
  // uma mudança valer na hora. A regra da rota é conferida aqui.
  const access = await getAccess(Number(req.user.id));
  req.user.profile = access.admin ? "admin" : "user";
  req.access = access;
  req.permissionGranted = await authorizeRoute(access, req);

  return next();
};

export default isAuth;
