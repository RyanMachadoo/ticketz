import { Request, Response, NextFunction } from "express";
import AppError from "../errors/AppError";
import { findSourceByToken } from "../services/IntegrationServices/SourceService";

/**
 * Autenticação das fontes de dados (fase 4): `Authorization: Bearer <token da
 * fonte>`. Anexa req.integrationSource. Fonte desativada é recusada.
 */
const sourceAuth = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const [scheme, token] = String(req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new AppError("não autorizado", 401);
  const source = await findSourceByToken(token);
  if (!source) throw new AppError("não autorizado", 401);
  if (!source.isActive) throw new AppError("fonte desativada no ticketz", 403);
  (req as any).integrationSource = source;
  next();
};

export default sourceAuth;
