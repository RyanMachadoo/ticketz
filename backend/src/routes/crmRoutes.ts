import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as CrmController from "../controllers/CrmController";

/**
 * CRM — Fase 1: funis por setor, negócios (quadro), histórico e linha do tempo
 * do cliente. Permissões de admin são checadas no controller.
 */
const crmRoutes = Router();

// Funis e etapas
crmRoutes.get("/crm/pipelines", isAuth, CrmController.listPipelines);
crmRoutes.post("/crm/pipelines", isAuth, CrmController.createPipeline);
crmRoutes.put("/crm/pipelines/order", isAuth, CrmController.reorderPipelines);
crmRoutes.put(
  "/crm/pipelines/:pipelineId",
  isAuth,
  CrmController.updatePipeline
);
crmRoutes.delete(
  "/crm/pipelines/:pipelineId",
  isAuth,
  CrmController.deletePipeline
);
crmRoutes.post(
  "/crm/pipelines/:pipelineId/stages",
  isAuth,
  CrmController.createStage
);
crmRoutes.put(
  "/crm/pipelines/:pipelineId/stages/order",
  isAuth,
  CrmController.reorderStages
);
crmRoutes.put("/crm/stages/:stageId", isAuth, CrmController.updateStage);
crmRoutes.delete("/crm/stages/:stageId", isAuth, CrmController.deleteStage);

// Quadro e negócios
crmRoutes.get("/crm/pipelines/:pipelineId/board", isAuth, CrmController.board);
crmRoutes.post("/crm/deals", isAuth, CrmController.createDeal);
crmRoutes.get("/crm/deals/:dealId", isAuth, CrmController.showDeal);
crmRoutes.put("/crm/deals/:dealId", isAuth, CrmController.updateDeal);
crmRoutes.put("/crm/deals/:dealId/move", isAuth, CrmController.moveDeal);
crmRoutes.delete("/crm/deals/:dealId", isAuth, CrmController.deleteDeal);
crmRoutes.get("/crm/deals/:dealId/events", isAuth, CrmController.dealEvents);
crmRoutes.post("/crm/deals/:dealId/notes", isAuth, CrmController.addNote);

// Cliente
crmRoutes.get(
  "/crm/contacts/:contactId/deals",
  isAuth,
  CrmController.contactDeals
);
crmRoutes.get(
  "/crm/contacts/:contactId/timeline",
  isAuth,
  CrmController.contactTimeline
);

export default crmRoutes;
