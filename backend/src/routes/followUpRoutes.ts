import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as C from "../controllers/FollowUpController";

/** Follow-up autônomo da IA (18/12/2026). Só admin (checado no controller). */
const followUpRoutes = Router();

followUpRoutes.get("/followup/rules", isAuth, C.listRules);
followUpRoutes.get("/followup/options", isAuth, C.options);
followUpRoutes.post("/followup/rules", isAuth, C.createRule);
followUpRoutes.put("/followup/rules/:ruleId", isAuth, C.updateRule);
followUpRoutes.delete("/followup/rules/:ruleId", isAuth, C.deleteRule);
followUpRoutes.get("/followup/rules/:ruleId/preview", isAuth, C.previewRule);
followUpRoutes.get("/followup/actions", isAuth, C.listActions);
followUpRoutes.get("/followup/paused", isAuth, C.listPaused);
followUpRoutes.get("/followup/contacts/:contactId", isAuth, C.contactFollowUp);
followUpRoutes.put("/followup/contacts/:contactId", isAuth, C.setPaused);

export default followUpRoutes;
