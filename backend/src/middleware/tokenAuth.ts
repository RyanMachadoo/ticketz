import { Request, Response, NextFunction } from "express";

import AppError from "../errors/AppError";
import Whatsapp from "../models/Whatsapp";
import { findApiToken } from "../services/IntegrationServices/ApiTokenService";

const tokenAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.headers.authorization) {
      throw new AppError("ERR_UNAUTHORIZED", 401);
    }
    const token = req.headers.authorization.replace("Bearer ", "");
    if (!token) {
      throw new AppError("ERR_UNAUTHORIZED", 401);
    }
    let whatsapp = await Whatsapp.findOne({ where: { token } });

    // Token de API novo (área Integrações, finalidade "Envio de mensagens"):
    // a conexão vem em ?whatsappId=, no cabeçalho X-Whatsapp-Id ou no corpo
    // JSON, e precisa ser da mesma empresa do token. (17/12/2026)
    if (!whatsapp) {
      const apiToken = await findApiToken(token, "messages");
      if (apiToken) {
        const wid = Number(
          req.query?.whatsappId ||
            req.headers["x-whatsapp-id"] ||
            req.body?.whatsappId
        );
        if (!Number.isInteger(wid) || wid <= 0) {
          throw new AppError("ERR_API_TOKEN_WHATSAPP_REQUIRED", 400);
        }
        whatsapp = await Whatsapp.findOne({
          where: { id: wid, companyId: apiToken.companyId }
        });
        if (!whatsapp) {
          throw new AppError("ERR_API_TOKEN_WHATSAPP_REQUIRED", 400);
        }
      }
    }
    if (whatsapp) {
      req.params = {
        whatsappId: whatsapp.id.toString()
      };
      req.companyId = whatsapp.companyId;
    } else {
      throw new AppError("ERR_UNAUTHORIZED", 401);
    }
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError("ERR_INTERNAL", 500);
  }

  return next();
};

export default tokenAuth;
