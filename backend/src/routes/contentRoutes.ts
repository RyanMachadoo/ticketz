import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as ContentController from "../controllers/ContentController";

/** Conteúdo recorrente com opt-out (CRM fase 5). */
const contentRoutes = Router();

contentRoutes.get("/content-categories", isAuth, ContentController.categories);
contentRoutes.post("/content-categories", isAuth, ContentController.createCategory);
contentRoutes.put("/content-categories/:categoryId", isAuth, ContentController.updateCategory);
contentRoutes.get("/content-settings", isAuth, ContentController.getSettings);
contentRoutes.put("/content-settings", isAuth, ContentController.saveSettings);

contentRoutes.post("/contents/audience/preview", isAuth, ContentController.preview);
contentRoutes.get("/contents", isAuth, ContentController.index);
contentRoutes.post("/contents", isAuth, ContentController.store);
contentRoutes.get("/contents/:contentId", isAuth, ContentController.show);
contentRoutes.put("/contents/:contentId", isAuth, ContentController.update);
contentRoutes.delete("/contents/:contentId", isAuth, ContentController.remove);
contentRoutes.post("/contents/:contentId/status", isAuth, ContentController.status);
contentRoutes.post("/contents/:contentId/test", isAuth, ContentController.test);
contentRoutes.get("/contents/:contentId/deliveries", isAuth, ContentController.deliveries);

contentRoutes.get("/crm/contacts/:contactId/content-preferences", isAuth, ContentController.contactPreferences);
contentRoutes.put("/crm/contacts/:contactId/content-preferences", isAuth, ContentController.setContactPreference);

export default contentRoutes;
