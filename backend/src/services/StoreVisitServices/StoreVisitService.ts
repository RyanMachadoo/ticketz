import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import CrmDeal from "../../models/CrmDeal";
import CrmPipeline from "../../models/CrmPipeline";
import CrmStage from "../../models/CrmStage";
import StoreVisit from "../../models/StoreVisit";
import User from "../../models/User";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import { resolveContact } from "../IntegrationServices/RecordService";
import {
  firstName,
  sendTeamNotice
} from "../TeamNotifyServices/TeamNotifyService";
import {
  walletTeam,
  getOwner,
  isManager,
  setOwner
} from "../WalletServices/WalletService";

/**
 * Visitas na loja (16/12/2026, validado com o Ryan).
 *
 * A RECEPÇÃO registra o cliente que chegou e distribui:
 *  - Escala (rotation): o próximo vendedor PRESENTE hoje, por ordem de quem
 *    recebeu cliente pela escala há mais tempo (cliente preferencial não
 *    conta na vez);
 *  - Preferencial (preferred): o vendedor escolhido (cliente da carteira).
 * Ao registrar: cliente na carteira do vendedor (se já for de outro, mantém o
 * dono), negócio no funil escolhido, aviso ao vendedor pelo número oficial
 * (template aviso_cliente_recepcao) e evento "visita_sem_fechar" para o
 * fluxo automático (que para sozinho quando o negócio é ganho/perdido).
 */

export const VISIT_EVENT = "visita_sem_fechar";

/** Data de hoje em Brasília (YYYY-MM-DD). */
export const todayBRT = (): string =>
  new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);

export const canReceive = (u: User | null | undefined): boolean =>
  isManager(u) || !!u?.isReception;

function emit(companyId: number, action: string, payload: any) {
  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit("storeVisit", { action, id: (payload as any)?.visit?.id || (payload as any)?.id }); // cada um busca o que pode ver
  } catch (e) {
    // socket é best-effort
  }
}

// ------------------------------------------------------------ escala

const sellerView = (u: User, today: string) => ({
  id: u.id,
  name: u.name,
  present: u.presentOn === today,
  hasWhatsapp: String(u.whatsappNumber || "").replace(/\D/g, "").length >= 10,
  lastStoreAssignAt: u.lastStoreAssignAt
});

/** Vendedores da escala, na ordem da vez (presentes primeiro). */
export async function listSellers(companyId: number) {
  const today = todayBRT();
  const users = await User.findAll({
    where: { companyId, isSeller: true },
    order: [["name", "ASC"]]
  });
  const view = users.map(u => sellerView(u, today));
  const queue = view
    .filter(s => s.present)
    .sort((a, b) => {
      const ta = a.lastStoreAssignAt
        ? new Date(a.lastStoreAssignAt).getTime()
        : 0;
      const tb = b.lastStoreAssignAt
        ? new Date(b.lastStoreAssignAt).getTime()
        : 0;
      return ta - tb || a.id - b.id;
    });
  return {
    today,
    sellers: view,
    queue: queue.map(s => s.id),
    next: queue[0] || null
  };
}

export async function setPresence(
  companyId: number,
  viewer: User,
  userId: number,
  present: boolean
) {
  if (!canReceive(viewer)) throw new AppError("ERR_NO_PERMISSION", 403);
  const seller = await User.findOne({
    where: { id: userId, companyId, isSeller: true }
  });
  if (!seller) throw new AppError("ERR_VISIT_SELLER_NOT_FOUND", 404);
  const today = todayBRT();
  // Quem chega no meio do dia entra no fim da fila (não "fura" a vez).
  const patch: any = { presentOn: present ? today : null };
  if (present && seller.presentOn !== today)
    patch.lastStoreAssignAt = new Date();
  await seller.update(patch);
  const data = await listSellers(companyId);
  emit(companyId, "presence", { sellers: data });
  return data;
}

// ------------------------------------------------------------ consulta

/** A recepção digita o telefone/CPF: de quem é o cliente? */
export async function lookupClient(
  companyId: number,
  viewer: User,
  q: { numero?: any; documento?: any }
) {
  if (!canReceive(viewer)) throw new AppError("ERR_NO_PERMISSION", 403);
  const digits = String(q.numero || "").replace(/\D/g, "");
  const doc = String(q.documento || "").replace(/\D/g, "");
  let contact: Contact | null = null;
  if (doc.length === 11 || doc.length === 14) {
    contact = await Contact.findOne({
      where: { companyId, document: doc, isGroup: false }
    });
  }
  if (!contact && digits.length >= 10) {
    const variants = Array.from(
      new Set([digits, digits.startsWith("55") ? digits : `55${digits}`])
    );
    contact = await Contact.findOne({
      where: { companyId, number: { [Op.in]: variants }, isGroup: false }
    });
  }
  if (!contact) return { found: false };
  const owner = await getOwner(contact);
  const visits = await StoreVisit.findAll({
    where: { companyId, contactId: contact.id },
    include: [{ model: User, attributes: ["id", "name"] }],
    order: [["visitedAt", "DESC"]],
    limit: 5
  });
  return {
    found: true,
    contact: {
      id: contact.id,
      name: contact.name,
      number: contact.number,
      document: contact.document
    },
    owner: owner ? { id: owner.id, name: owner.name } : null,
    visits: visits.map(v => ({
      id: v.id,
      visitedAt: v.visitedAt,
      seller: v.user?.name || null,
      status: v.status,
      interest: v.interest
    }))
  };
}

// ------------------------------------------------------------ registrar

export interface VisitInput {
  nome?: any;
  numero?: any;
  documento?: any;
  pipelineId?: any;
  interest?: any;
  notes?: any;
  mode?: any; // rotation | preferred
  userId?: any; // vendedor (preferencial)
}

export async function createVisit(
  companyId: number,
  viewer: User,
  body: VisitInput
) {
  if (!canReceive(viewer)) throw new AppError("ERR_NO_PERMISSION", 403);
  const mode = body.mode === "preferred" ? "preferred" : "rotation";
  const nome = String(body.nome || "")
    .trim()
    .slice(0, 120);
  if (!nome) throw new AppError("ERR_VISIT_NAME_REQUIRED", 400);
  if (String(body.numero || "").replace(/\D/g, "").length < 10)
    throw new AppError("ERR_VISIT_PHONE_REQUIRED", 400);
  const pipeline = await CrmPipeline.findOne({
    where: { id: Number(body.pipelineId) || 0, companyId }
  });
  if (!pipeline) throw new AppError("ERR_VISIT_PIPELINE_REQUIRED", 400);

  // vendedor
  let seller: User | null = null;
  if (mode === "preferred") {
    seller = await User.findOne({
      where: { id: Number(body.userId) || 0, companyId }
    });
    if (!seller) throw new AppError("ERR_VISIT_SELLER_REQUIRED", 400);
  } else {
    const { next } = await listSellers(companyId);
    if (!next) throw new AppError("ERR_VISIT_NO_SELLER_PRESENT", 400);
    seller = await User.findByPk(next.id);
  }

  // cliente
  const who = await resolveContact(companyId, {
    nome,
    numero: body.numero,
    documento: body.documento
  });
  const contact = who.contact;
  if (!contact) throw new AppError("ERR_VISIT_PHONE_REQUIRED", 400);
  if (!contact.name || contact.name === contact.number)
    await contact.update({ name: nome });

  const owner = await setOwner(contact, seller.id, { keepExisting: true });
  const ownerUser = owner.kept ? await getOwner(contact) : null;
  const interest =
    String(body.interest || "")
      .trim()
      .slice(0, 200) || null;
  const notes =
    String(body.notes || "")
      .trim()
      .slice(0, 2000) || null;

  // negócio no funil (responsável = vendedor que atendeu)

  const { createDeal } = require("../CrmServices/DealService");
  const deal: CrmDeal = await createDeal(companyId, viewer.id, {
    pipelineId: pipeline.id,
    contactId: contact.id,
    userId: seller.id,
    title: interest ? `Visita — ${interest}` : `Visita na loja — ${nome}`,
    source: "loja",
    notes
  });

  const visit = await StoreVisit.create({
    companyId,
    contactId: contact.id,
    userId: seller.id,
    createdBy: viewer.id,
    pipelineId: pipeline.id,
    dealId: deal.id,
    mode,
    interest,
    notes,
    status: "open",
    ownerKept: owner.kept,
    visitedAt: new Date()
  } as any);
  if (mode === "rotation")
    await seller.update({ lastStoreAssignAt: new Date() });

  // aviso ao vendedor (número oficial)
  const distribution =
    mode === "preferred"
      ? owner.kept && ownerUser && ownerUser.id !== seller.id
        ? `Preferencial (cliente da carteira de ${firstName(ownerUser.name)})`
        : "Cliente preferencial da sua carteira"
      : "Escala da loja (sua vez)";
  const notice = await sendTeamNotice(
    companyId,
    "reception",
    seller.whatsappNumber,
    [
      firstName(seller.name),
      contact.name || nome,
      interest || pipeline.name,
      distribution
    ]
  );

  // fluxo automático de visita

  const { triggerApiEvent } = require("../FlowServices/FlowEngine");
  const fired = await triggerApiEvent(companyId, VISIT_EVENT, contact, {
    reference: `visita:${visit.id}`,
    eventAt: visit.visitedAt,
    dealId: deal.id,
    payload: {
      vendedor: firstName(seller.name),
      vendedor_nome: seller.name,
      interesse: interest || pipeline.name,
      funil: pipeline.name,
      visita_id: visit.id,
      distribuicao: mode === "preferred" ? "preferencial" : "escala"
    }
  });

  logger.info(
    `[Visitas] ${viewer.name} registrou visita ${visit.id}: ${contact.name} -> ${seller.name} (${mode})${
      owner.kept ? ` · dono mantido: ${ownerUser?.name}` : ""
    } · aviso ${notice.ok ? "enviado" : `NÃO enviado (${notice.error})`} · fluxos ${fired.started.length}`
  );
  emit(companyId, "create", { visitId: visit.id });

  return {
    visit: await getVisit(companyId, visit.id),
    seller: { id: seller.id, name: seller.name },
    owner: { kept: owner.kept, name: ownerUser?.name || seller.name },
    notice: { ok: notice.ok, error: notice.error || null },
    flows: { started: fired.started.length, skipped: fired.skipped },
    warnings: who.warnings
  };
}

// ------------------------------------------------------------ lista

const VISIT_INCLUDE = [
  { model: Contact, attributes: ["id", "name", "number", "walletUserId"] },
  { model: User, attributes: ["id", "name"] },
  {
    model: CrmDeal,
    attributes: ["id", "title", "status", "stageId", "pipelineId"],
    include: [
      { model: CrmStage, attributes: ["id", "name", "kind", "color"] },
      { model: CrmPipeline, attributes: ["id", "name"] }
    ]
  }
];

export async function getVisit(companyId: number, id: number) {
  const v = await StoreVisit.findOne({
    where: { id, companyId },
    include: VISIT_INCLUDE as any
  });
  if (!v) throw new AppError("ERR_VISIT_NOT_FOUND", 404);
  return v;
}

export async function listVisits(
  companyId: number,
  viewer: User,
  q: { from?: any; to?: any; userId?: any; status?: any }
) {
  const where: any = { companyId };
  const from = /^\d{4}-\d{2}-\d{2}$/.test(String(q.from || ""))
    ? String(q.from)
    : todayBRT();
  const to = /^\d{4}-\d{2}-\d{2}$/.test(String(q.to || ""))
    ? String(q.to)
    : from;
  where.visitedAt = {
    [Op.gte]: new Date(`${from}T00:00:00-03:00`),
    [Op.lte]: new Date(`${to}T23:59:59.999-03:00`)
  };
  const team = await walletTeam(viewer);
  const wanted = Number(q.userId) || null;
  if (wanted && (!team || team.includes(wanted))) where.userId = wanted;
  else if (team) where.userId = { [Op.in]: team };
  if (["open", "won", "lost"].includes(String(q.status)))
    where.status = String(q.status);
  const visits = await StoreVisit.findAll({
    where,
    include: VISIT_INCLUDE as any,
    order: [["visitedAt", "DESC"]],
    limit: 500
  });
  return {
    from,
    to,
    visits,
    canReceive: canReceive(viewer),
    canSeeAll: !team || team.length > 1
  };
}

/** Vendido / perdido pela tela de visitas: move o negócio (para o fluxo). */
export async function closeVisit(
  companyId: number,
  viewer: User,
  id: number,
  body: { status?: any; lostReason?: any }
) {
  const visit = await getVisit(companyId, id);
  const team = await walletTeam(viewer);
  if (team && !team.includes(visit.userId))
    throw new AppError("ERR_NO_PERMISSION", 403);
  const status =
    body.status === "won" ? "won" : body.status === "lost" ? "lost" : null;
  if (!status) throw new AppError("ERR_VISIT_INVALID_STATUS", 400);
  if (visit.dealId) {
    const stage = await CrmStage.findOne({
      where: { companyId, pipelineId: visit.pipelineId, kind: status },
      order: [["position", "ASC"]]
    });
    if (stage) {
      const { moveDeal } = require("../CrmServices/DealService");
      await moveDeal(companyId, viewer.id, visit.dealId, {
        stageId: stage.id,
        lostReason: body.lostReason || null
      });
    }
  }
  // onDealEvent já fecha a visita; garante para visita sem negócio
  await visit.reload();
  if (visit.status === "open") {
    await visit.update({ status, closedAt: new Date() });

    const { stopRunsFor } = require("../FlowServices/FlowEngine");
    await stopRunsFor(companyId, visit.contactId, {
      dealId: visit.dealId,
      dealStatus: status
    });
  }
  emit(companyId, "update", { visitId: visit.id });
  return getVisit(companyId, id);
}

/** Chamado pelo motor quando um negócio é ganho/perdido. Nunca lança. */
export async function onVisitDealClosed(
  dealId: number,
  kind: "won" | "lost"
): Promise<void> {
  try {
    const [n] = await StoreVisit.update(
      { status: kind, closedAt: new Date() },
      { where: { dealId, status: "open" } }
    );
    if (n)
      logger.info(
        `[Visitas] negócio ${dealId} ${kind === "won" ? "ganho" : "perdido"}: visita fechada`
      );
  } catch (err: any) {
    logger.warn(
      `[Visitas] não atualizou a visita do negócio ${dealId}: ${err?.message}`
    );
  }
}
