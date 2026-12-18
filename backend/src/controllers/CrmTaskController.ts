import { Request, Response } from "express";
import AppError from "../errors/AppError";
import User from "../models/User";
import * as Tasks from "../services/CrmServices/TaskService";
import * as Approvals from "../services/AIAgentServices/AgentSystemTools";

/** Tarefas do CRM e aprovações das ações da IA (18/12/2026). */

const me = async (req: Request): Promise<User> => {
  const user = await User.findByPk(req.user.id);
  if (!user) throw new AppError("ERR_NO_USER_FOUND", 404);
  return user;
};
const cid = (req: Request) => Number(req.user.companyId);

export const listTasks = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(await Tasks.listTasks(cid(req), await me(req), req.query as any));

export const taskCounts = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(await Tasks.taskCounts(cid(req), await me(req)));

export const createTask = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const body = req.body || {};
  return res.json(
    await Tasks.createTask(cid(req), Number(req.user.id), {
      title: body.title,
      description: body.description,
      dueAt: body.dueAt,
      assigneeId: body.assigneeId,
      contactId: body.contactId,
      dealId: body.dealId,
      ticketId: body.ticketId
    })
  );
};

export const updateTask = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Tasks.updateTask(
      cid(req),
      await me(req),
      Number(req.params.taskId),
      req.body || {}
    )
  );

export const deleteTask = async (
  req: Request,
  res: Response
): Promise<Response> => {
  await Tasks.deleteTask(cid(req), await me(req), Number(req.params.taskId));
  return res.json({ ok: true });
};

export const listApprovals = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Approvals.listApprovals(cid(req), await me(req), {
      status: String(req.query.status || "pending"),
      ticketId: req.query.ticketId ? Number(req.query.ticketId) : undefined
    })
  );

export const approvalsCount = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json({ pending: await Approvals.pendingCount(cid(req), await me(req)) });

export const decideApproval = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await Approvals.decideApproval(
      cid(req),
      await me(req),
      Number(req.params.approvalId),
      req.params.decision === "approve"
    )
  );
