import { Request } from "express";

/**
 * Admin, ou perfil com a permissão desta rota (22/12/2026). A permissão exigida
 * por cada rota está em services/AccessServices/accessRules.ts.
 */
const isAllowed = (req: Request): boolean =>
  req.user?.profile === "admin" || !!req.permissionGranted;

export default isAllowed;
