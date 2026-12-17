import { Router } from "express";
import isAuth from "../middleware/isAuth";
import isAdmin from "../middleware/isAdmin";
import * as Hub from "../controllers/IntegrationHubController";

/** Área de Integrações (admin): formulários e tokens de API. */
const integrationHubRoutes = Router();

integrationHubRoutes.get("/lead-forms", isAuth, isAdmin, Hub.listForms);
integrationHubRoutes.post("/lead-forms", isAuth, isAdmin, Hub.createForm);
// eventos dos formulários: sugestões no gatilho do fluxo (qualquer usuário)
integrationHubRoutes.get("/lead-forms/events", isAuth, Hub.formEvents);
integrationHubRoutes.get(
  "/lead-forms/flow-options",
  isAuth,
  isAdmin,
  Hub.flowOptions
);
integrationHubRoutes.post(
  "/lead-forms/flow",
  isAuth,
  isAdmin,
  Hub.createFlowForForm
);
integrationHubRoutes.put(
  "/lead-forms/:formId",
  isAuth,
  isAdmin,
  Hub.updateForm
);
integrationHubRoutes.post(
  "/lead-forms/:formId/key",
  isAuth,
  isAdmin,
  Hub.regenerateFormKey
);
integrationHubRoutes.delete(
  "/lead-forms/:formId",
  isAuth,
  isAdmin,
  Hub.deleteForm
);
integrationHubRoutes.get(
  "/lead-forms/:formId/submissions",
  isAuth,
  isAdmin,
  Hub.formSubmissions
);

integrationHubRoutes.get("/api-tokens", isAuth, isAdmin, Hub.listTokens);
integrationHubRoutes.post("/api-tokens", isAuth, isAdmin, Hub.createToken);
integrationHubRoutes.put(
  "/api-tokens/:tokenId",
  isAuth,
  isAdmin,
  Hub.updateToken
);
integrationHubRoutes.delete(
  "/api-tokens/:tokenId",
  isAuth,
  isAdmin,
  Hub.deleteToken
);

export default integrationHubRoutes;
