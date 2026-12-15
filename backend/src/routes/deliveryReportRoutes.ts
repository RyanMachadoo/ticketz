import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as DeliveryReportController from "../controllers/DeliveryReportController";

/** Relatórios de entrega (campanhas, conteúdos e fluxos). */
const deliveryReportRoutes = Router();

deliveryReportRoutes.get("/delivery-reports", isAuth, DeliveryReportController.index);
deliveryReportRoutes.get("/delivery-reports/recipients", isAuth, DeliveryReportController.recipients);
deliveryReportRoutes.get("/delivery-reports/export", isAuth, DeliveryReportController.exportXlsx);

export default deliveryReportRoutes;
