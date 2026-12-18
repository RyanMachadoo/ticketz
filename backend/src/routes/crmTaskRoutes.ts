import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as C from "../controllers/CrmTaskController";

/** Tarefas do CRM e "Aprovações da IA" (18/12/2026). */
const crmTaskRoutes = Router();

crmTaskRoutes.get("/crm/tasks", isAuth, C.listTasks);
crmTaskRoutes.get("/crm/tasks/counts", isAuth, C.taskCounts);
crmTaskRoutes.post("/crm/tasks", isAuth, C.createTask);
crmTaskRoutes.put("/crm/tasks/:taskId", isAuth, C.updateTask);
crmTaskRoutes.delete("/crm/tasks/:taskId", isAuth, C.deleteTask);

crmTaskRoutes.get("/ai-approvals", isAuth, C.listApprovals);
crmTaskRoutes.get("/ai-approvals/count", isAuth, C.approvalsCount);
crmTaskRoutes.post(
  "/ai-approvals/:approvalId/:decision(approve|reject)",
  isAuth,
  C.decideApproval
);

export default crmTaskRoutes;
