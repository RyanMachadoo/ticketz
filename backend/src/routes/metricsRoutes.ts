import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as MetricsController from "../controllers/MetricsController";

/**
 * Métricas do CRM e dos fluxos (fase 3). Registrado ANTES de crmRoutes e
 * flowRoutes para "/flows/metrics" não cair em "/flows/:flowId".
 */
const metricsRoutes = Router();

metricsRoutes.get("/crm/metrics", isAuth, MetricsController.crm);
metricsRoutes.get("/crm/metrics/export", isAuth, MetricsController.crmExport);
metricsRoutes.get("/flows/metrics", isAuth, MetricsController.flows);
metricsRoutes.get("/flows/:flowId/metrics", isAuth, MetricsController.flow);

export default metricsRoutes;
