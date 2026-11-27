import { Router } from "express";
import isAuth from "../middleware/isAuth";
import sourceAuth from "../middleware/sourceAuth";
import * as IntegrationController from "../controllers/IntegrationController";

/** Conectores (CRM fase 4). */
const integrationRoutes = Router();

// API das fontes (Authorization: Bearer <token da fonte>)
integrationRoutes.get("/integrations/ping", sourceAuth, IntegrationController.ping);
integrationRoutes.post("/integrations/records", sourceAuth, IntegrationController.pushRecords);
integrationRoutes.post("/integrations/records/remove", sourceAuth, IntegrationController.removeRecords);
integrationRoutes.post("/integrations/events", sourceAuth, IntegrationController.pushEvent);

// Tela de fontes (admin)
integrationRoutes.get("/crm/sources", isAuth, IntegrationController.listSources);
integrationRoutes.post("/crm/sources", isAuth, IntegrationController.createSource);
integrationRoutes.put("/crm/sources/:sourceId", isAuth, IntegrationController.updateSource);
integrationRoutes.post("/crm/sources/:sourceId/token", isAuth, IntegrationController.generateToken);
integrationRoutes.delete("/crm/sources/:sourceId/token", isAuth, IntegrationController.revokeToken);
integrationRoutes.delete("/crm/sources/:sourceId", isAuth, IntegrationController.deleteSource);

// Visão 360 do contato
integrationRoutes.get("/crm/contacts/:contactId/records", isAuth, IntegrationController.contactRecords);
integrationRoutes.put("/crm/contacts/:contactId/document", isAuth, IntegrationController.setContactDocument);

export default integrationRoutes;
