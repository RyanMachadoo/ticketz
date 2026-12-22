import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import CrmTask from "../../models/CrmTask";
import Contact from "../../models/Contact";
import CrmDeal from "../../models/CrmDeal";
import User from "../../models/User";
import AIAgent from "../../models/AIAgent";
import Ticket from "../../models/Ticket";
import {
  Access,
  getAccess,
  isTeammate,
  seesAll
} from "../AccessServices/AccessService";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import {
  prettyPhone,
  sendTeamNotice
} from "../TeamNotifyServices/TeamNotifyService";

/**
 * Tarefas do CRM (18/12/2026, validado com o Ryan): retornos com prazo e
 * responsável, ligados ao cliente/negócio. Criadas por pessoas ou pelo agente
 * de IA. No horário, o responsável recebe aviso no WhatsApp (template oficial
 * aviso_interno) e na tela.
 */

const INCLUDE = [
  { model: User, as: "assignee", attributes: ["id", "name"] },
  { model: Contact, attributes: ["id", "name", "number"] },
  { model: CrmDeal, attributes: ["id", "title", "status"] },
  { model: AIAgent, as: "createdByAgent", attributes: ["id", "name"] },
  { model: AIAgent, as: "assigneeAgent", attributes: ["id", "name"] },
  { model: Ticket, attributes: ["id", "uuid"] }
];

const serialize = (t: CrmTask) => ({
  id: t.id,
  title: t.title,
  description: t.description,
  dueAt: t.dueAt,
  status: t.status,
  overdue: t.status === "open" && new Date(t.dueAt).getTime() < Date.now(),
  assignee: t.assignee ? { id: t.assignee.id, name: t.assignee.name } : null,
  assigneeAgent: t.assigneeAgent
    ? { id: t.assigneeAgent.id, name: t.assigneeAgent.name }
    : null,
  contact: t.contact
    ? { id: t.contact.id, name: t.contact.name, number: t.contact.number }
    : null,
  deal: t.deal
    ? { id: t.deal.id, title: t.deal.title, status: t.deal.status }
    : null,
  ticketId: t.ticketId,
  ticketUuid: t.ticket?.uuid || null,
  createdBy: t.createdBy,
  createdByAgent: t.createdByAgent
    ? { id: t.createdByAgent.id, name: t.createdByAgent.name }
    : null,
  completedAt: t.completedAt,
  createdAt: t.createdAt
});

const emit = (companyId: number, action: string, task: any) => {
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit(`company-${companyId}-crmTask`, { action, id: task?.id }); // cada um busca o que pode ver
  } catch (e) {
    // best-effort
  }
};

const clean = (v: any, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);

const parseDate = (v: any): Date => {
  const d = v instanceof Date ? v : new Date(v);
  if (!v || Number.isNaN(d.getTime()))
    throw new AppError("ERR_CRM_TASK_DUE_INVALID", 400);
  return d;
};

async function checkRefs(companyId: number, data: any) {
  if (data.assigneeId) {
    const u = await User.findOne({
      where: { id: data.assigneeId, companyId },
      attributes: ["id"]
    });
    if (!u) throw new AppError("ERR_CRM_TASK_ASSIGNEE_NOT_FOUND", 400);
  }
  if (data.contactId) {
    const c = await Contact.findOne({
      where: { id: data.contactId, companyId },
      attributes: ["id"]
    });
    if (!c) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  }
  if (data.dealId) {
    const d = await CrmDeal.findOne({
      where: { id: data.dealId, companyId },
      attributes: ["id", "contactId"]
    });
    if (!d) throw new AppError("ERR_CRM_DEAL_NOT_FOUND", 404);
    if (data.contactId && d.contactId !== Number(data.contactId))
      throw new AppError("ERR_CRM_TASK_DEAL_OTHER_CONTACT", 400);
    if (!data.contactId) data.contactId = d.contactId;
  }
}

const load = async (companyId: number, id: number) => {
  const t = await CrmTask.findOne({
    where: { id, companyId },
    include: INCLUDE as any
  });
  if (!t) throw new AppError("ERR_CRM_TASK_NOT_FOUND", 404);
  return t;
};

export async function createTask(
  companyId: number,
  userId: number | null,
  data: {
    title: any;
    description?: any;
    dueAt: any;
    assigneeId?: any;
    contactId?: any;
    dealId?: any;
    ticketId?: any;
    createdByAgentId?: number | null;
    assigneeAgentId?: number | null;
  }
) {
  const title = clean(data.title, 160);
  if (!title) throw new AppError("ERR_CRM_TASK_TITLE_REQUIRED", 400);
  const refs: any = {
    assigneeId: data.assigneeId ? Number(data.assigneeId) : null,
    contactId: data.contactId ? Number(data.contactId) : null,
    dealId: data.dealId ? Number(data.dealId) : null
  };
  await checkRefs(companyId, refs);
  const task = await CrmTask.create({
    companyId,
    title,
    description: clean(data.description, 4000) || null,
    dueAt: parseDate(data.dueAt),
    status: "open",
    assigneeId: data.assigneeAgentId
      ? null
      : refs.assigneeId || userId || null,
    assigneeAgentId: data.assigneeAgentId || null,
    contactId: refs.contactId,
    dealId: refs.dealId,
    ticketId: data.ticketId ? Number(data.ticketId) : null,
    createdBy: userId || null,
    createdByAgentId: data.createdByAgentId || null
  } as any);
  const full = serialize(await load(companyId, task.id));
  emit(companyId, "create", full);
  return full;
}

const canEdit = (user: User, access: Access, t: CrmTask) =>
  seesAll(access) ||
  (access.scope === "sector" &&
    [t.assigneeId, t.createdBy].some(p => p && isTeammate(access, p))) ||
  t.assigneeId === user.id ||
  t.createdBy === user.id;

export async function updateTask(
  companyId: number,
  user: User,
  id: number,
  data: any
) {
  const task = await load(companyId, id);
  if (!canEdit(user, await getAccess(user.id), task)) throw new AppError("ERR_CRM_TASK_FORBIDDEN", 403);
  const patch: any = {};
  if (data.title !== undefined) {
    patch.title = clean(data.title, 160);
    if (!patch.title) throw new AppError("ERR_CRM_TASK_TITLE_REQUIRED", 400);
  }
  if (data.description !== undefined)
    patch.description = clean(data.description, 4000) || null;
  if (data.dueAt !== undefined) {
    patch.dueAt = parseDate(data.dueAt);
    patch.notifiedAt = null;
  }
  if (data.assigneeId !== undefined) {
    const refs: any = {
      assigneeId: data.assigneeId ? Number(data.assigneeId) : null
    };
    await checkRefs(companyId, refs);
    patch.assigneeId = refs.assigneeId;
    if (refs.assigneeId) patch.assigneeAgentId = null; // pessoa assumiu a tarefa da IA
    patch.notifiedAt = null;
  }
  if (data.status !== undefined) {
    if (!["open", "done", "canceled"].includes(data.status))
      throw new AppError("ERR_CRM_TASK_STATUS_INVALID", 400);
    patch.status = data.status;
    patch.completedAt = data.status === "open" ? null : new Date();
    patch.completedBy = data.status === "open" ? null : user.id;
  }
  await task.update(patch);
  const full = serialize(await load(companyId, id));
  emit(companyId, "update", full);
  return full;
}

/**
 * Fecha uma tarefa da própria IA (follow-up, 18/12/2026):
 *  - done=true: a IA fez o contato → tarefa concluída com o resultado;
 *  - done=false: a IA não pôde fazer → volta para uma pessoa (dono da carteira
 *    ou quem atende), que recebe o lembrete normal.
 */
export async function finishAgentTask(
  companyId: number,
  id: number,
  outcome: { done: boolean; note: string; fallbackUserId?: number | null }
) {
  const task = await CrmTask.findOne({ where: { id, companyId } });
  if (!task) return null;
  const note = clean(outcome.note, 600);
  const description = clean(
    `${task.description ? `${task.description}\n\n` : ""}🤖 IA: ${note}`,
    4000
  );
  if (outcome.done) {
    await task.update({
      status: "done",
      completedAt: new Date(),
      description
    } as any);
  } else {
    await task.update({
      assigneeAgentId: null,
      assigneeId: outcome.fallbackUserId || null,
      notifiedAt: null,
      description
    } as any);
  }
  const full = serialize(await load(companyId, id));
  emit(companyId, "update", full);
  return full;
}

export async function deleteTask(companyId: number, user: User, id: number) {
  const task = await load(companyId, id);
  if (!canEdit(user, await getAccess(user.id), task)) throw new AppError("ERR_CRM_TASK_FORBIDDEN", 403);
  await task.destroy();
  emit(companyId, "delete", { id });
}

export async function listTasks(
  companyId: number,
  user: User,
  q: {
    scope?: string;
    status?: string;
    contactId?: any;
    dealId?: any;
    assigneeId?: any;
  }
) {
  const where: any = { companyId };
  const access = await getAccess(user.id);
  const isAdmin = seesAll(access);
  // Gerente: "Todas" são as da equipe dele.
  const lead = !isAdmin && access.scope === "sector";
  // Atendente vê as tarefas dele; admin vê todas (ou as dele, em "Minhas").
  if (q.scope !== "all" || !(isAdmin || lead)) where.assigneeId = user.id;
  else if (q.assigneeId && isTeammate(access, Number(q.assigneeId)))
    where.assigneeId = Number(q.assigneeId);
  else if (lead) where.assigneeId = { [Op.in]: access.teamIds };
  if (q.contactId) {
    where.contactId = Number(q.contactId);
    if (isAdmin) delete where.assigneeId;
    else if (lead) where.assigneeId = { [Op.in]: access.teamIds };
  }
  if (q.dealId) {
    where.dealId = Number(q.dealId);
    if (isAdmin) delete where.assigneeId;
    else if (lead) where.assigneeId = { [Op.in]: access.teamIds };
  }
  const now = new Date();
  const endOfDay = new Date(
    Math.ceil((now.getTime() - 3 * 3600e3) / 86400e3) * 86400e3 + 3 * 3600e3
  );
  switch (q.status) {
    case "done":
      where.status = { [Op.in]: ["done", "canceled"] };
      break;
    case "overdue":
      where.status = "open";
      where.dueAt = { [Op.lt]: now };
      break;
    case "today":
      where.status = "open";
      where.dueAt = { [Op.lt]: endOfDay };
      break;
    case "all":
      break;
    default:
      where.status = "open";
  }
  const rows = await CrmTask.findAll({
    where,
    include: INCLUDE as any,
    order: [["dueAt", q.status === "done" ? "DESC" : "ASC"]],
    limit: 300
  });
  return rows.map(serialize);
}

export async function taskCounts(companyId: number, user: User) {
  const now = new Date();
  const base = { companyId, assigneeId: user.id, status: "open" };
  const [open, overdue] = await Promise.all([
    CrmTask.count({ where: base }),
    CrmTask.count({ where: { ...base, dueAt: { [Op.lt]: now } } })
  ]);
  return { open, overdue };
}

const fmt = (d: Date) =>
  new Date(new Date(d).getTime() - 3 * 3600e3)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");

/** Worker: avisa o responsável das tarefas que venceram (uma vez por tarefa). */
export async function processDueTasks(): Promise<number> {
  const due = await CrmTask.findAll({
    where: {
      status: "open",
      notifiedAt: null,
      // tarefas da própria IA são feitas pelo follow-up (FollowUpService)
      assigneeAgentId: null,
      dueAt: { [Op.lte]: new Date() }
    },
    include: [
      {
        model: User,
        as: "assignee",
        attributes: ["id", "name", "whatsappNumber"]
      },
      { model: Contact, attributes: ["id", "name", "number"] }
    ],
    order: [["dueAt", "ASC"]],
    limit: 100
  });
  for (const task of due) {
    // marca antes de enviar: nunca avisa duas vezes
    // eslint-disable-next-line no-await-in-loop
    const [n] = await CrmTask.update({ notifiedAt: new Date() } as any, {
      where: { id: task.id, notifiedAt: null }
    });
    if (!n) continue;
    const number = task.assignee?.whatsappNumber;
    if (number) {
      // eslint-disable-next-line no-await-in-loop
      const notice = await sendTeamNotice(task.companyId, "internal", number, [
        `Tarefa para agora: ${task.title} (prazo ${fmt(task.dueAt)})`,
        task.contact?.name || "-",
        prettyPhone(task.contact?.number)
      ]);
      if (!notice.ok)
        logger.warn(
          `[Tarefas] aviso da tarefa ${task.id} não enviado: ${notice.error}`
        );
    }
    emit(task.companyId, "due", {
      id: task.id,
      assigneeId: task.assigneeId,
      title: task.title
    });
  }
  return due.length;
}
