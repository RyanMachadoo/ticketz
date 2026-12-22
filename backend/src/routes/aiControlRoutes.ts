import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as C from "../controllers/AiControlController";

/** Central da IA (18/12/2026). */
const aiControlRoutes = Router();

aiControlRoutes.get("/ai-control", isAuth, C.show);
aiControlRoutes.get("/ai-control/state", isAuth, C.state);
aiControlRoutes.get("/ai-control/watch-runs", isAuth, C.watchRuns);
aiControlRoutes.put("/ai-control", isAuth, C.update);
aiControlRoutes.put("/ai-control/agents/:agentId", isAuth, C.setAgent);

export default aiControlRoutes;
