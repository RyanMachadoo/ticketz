import { Router } from "express";
import isAuth from "../middleware/isAuth";
import automationAuth from "../middleware/automationAuth";
import * as FlowController from "../controllers/FlowController";

/** Fluxos (CRM fase 2). Permissões de admin checadas no controller. */
const flowRoutes = Router();

// API interna (mesmo token das automações): eventos que iniciam fluxos.
flowRoutes.post("/flows/events", automationAuth, FlowController.apiEvent);

flowRoutes.get("/flows", isAuth, FlowController.index);
flowRoutes.post("/flows", isAuth, FlowController.store);
flowRoutes.get("/flows/manual", isAuth, FlowController.manualList);
flowRoutes.get("/flows/runs/:runId", isAuth, FlowController.showRun);
flowRoutes.post("/flows/runs/:runId/cancel", isAuth, FlowController.cancelRun);
flowRoutes.get("/flows/:flowId", isAuth, FlowController.show);
flowRoutes.put("/flows/:flowId", isAuth, FlowController.update);
flowRoutes.delete("/flows/:flowId", isAuth, FlowController.remove);
flowRoutes.post("/flows/:flowId/publish", isAuth, FlowController.publish);
flowRoutes.post("/flows/:flowId/active", isAuth, FlowController.setActive);
flowRoutes.post("/flows/:flowId/test", isAuth, FlowController.test);
flowRoutes.post("/flows/:flowId/start", isAuth, FlowController.startManual);
flowRoutes.get("/flows/:flowId/runs", isAuth, FlowController.runs);

export default flowRoutes;
