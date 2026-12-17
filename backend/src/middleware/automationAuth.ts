import { Request, Response, NextFunction } from "express";
import AppError from "../errors/AppError";
import { findApiToken } from "../services/IntegrationServices/ApiTokenService";

/**
 * Autenticação do endpoint de gatilho das automações. O API interno do Ryan
 * envia `Authorization: Bearer <AUTOMATION_API_TOKEN>`. A empresa alvo vem de
 * AUTOMATION_COMPANY_ID (padrão 1) e é anexada em req.automationCompanyId.
 *
 * Config (variáveis de ambiente):
 *   AUTOMATION_API_TOKEN   -> token secreto (obrigatório)
 *   AUTOMATION_COMPANY_ID  -> empresa das automações (padrão 1)
 */
const automationAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  // Token de API novo (área Integrações, finalidade "Eventos de fluxo"):
  // a empresa vem do próprio token. (17/12/2026)
  const [bearer, apiToken] = String(req.headers.authorization || "").split(" ");
  if (bearer === "Bearer" && apiToken) {
    const row = await findApiToken(apiToken, "flows");
    if (row) {
      (req as any).automationCompanyId = row.companyId;
      return next();
    }
  }

  const configured = process.env.AUTOMATION_API_TOKEN;
  if (!configured) {
    // Sem token global no servidor: só os tokens de API da área Integrações.
    throw new AppError("não autorizado", 401);
  }

  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token || token !== configured) {
    throw new AppError("não autorizado", 401);
  }

  (req as any).automationCompanyId = Number(
    process.env.AUTOMATION_COMPANY_ID || 1
  );
  next();
};

export default automationAuth;
