import { Op, WhereOptions } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import CrmDeal from "../../models/CrmDeal";
import CrmDealEvent from "../../models/CrmDealEvent";
import CrmPipeline from "../../models/CrmPipeline";
import CrmStage from "../../models/CrmStage";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import { emitDealEvent } from "../../helpers/emitScoped";
import { Access, asWhere, dealSql } from "../AccessServices/AccessService";
import { logger } from "../../utils/logger";
import { dispatchWebhookEvent } from "../WebhookServices/DispatchWebhook";
import { ensureDefaultPipelines } from "./PipelineService";

/** Includes padrão de um negócio (o que o card e o webhook precisam). */
const DEAL_INCLUDE = [
  {
    model: Contact,
    attributes: ["id", "name", "number", "email", "profilePicUrl", "channel"]
  },
  { model: User, attributes: ["id", "name"] },
  { model: CrmStage, attributes: ["id", "name", "kind", "color", "position"] },
  { model: CrmPipeline, attributes: ["id", "name", "key", "color"] },
  { model: Ticket, attributes: ["id", "uuid", "status", "whatsappId"] }
];

const SOURCES = [
  "manual",
  "conversa",
  "campanha",
  "ia",
  "anuncio",
  "api",
  "indicacao",
  "loja",
  "fluxo"
];

/** Opções internas: profundidade de fluxos encadeados (evita laço). */
export interface DealOpts {
  flowDepth?: number;
}

/**
 * Gatilho dos fluxos (CRM fase 2). Import tardio para evitar dependência
 * circular (o motor de fluxos também usa este serviço). Nunca lança.
 */
function fireFlowTrigger(
  companyId: number,
  kind: "created" | "stage_changed" | "won" | "lost",
  deal: CrmDeal,
  opts?: DealOpts
): void {
  try {
    // eslint-disable-next-line global-require
    const { onDealEvent } = require("../FlowServices/FlowEngine");
    onDealEvent(companyId, kind, deal, opts?.flowDepth || 0);
  } catch (err: any) {
    logger.warn(`[CRM] gatilho de fluxo não disparado: ${err?.message}`);
  }
}

export async function loadDeal(
  companyId: number,
  dealId: number
): Promise<CrmDeal> {
  const deal = await CrmDeal.findOne({
    where: { id: dealId, companyId },
    include: DEAL_INCLUDE
  });
  if (!deal) throw new AppError("ERR_CRM_DEAL_NOT_FOUND", 404);
  return deal;
}

/** Tempo real: atualiza o quadro de quem enxerga o negócio. */
function emitDeal(
  companyId: number,
  action: "create" | "update" | "delete",
  deal: any,
  previousOwner?: number | null
): void {
  emitDealEvent(companyId, action, deal, previousOwner);
}

/** Webhook de saída (Integrações) com a conexão da conversa, se houver. */
function dispatchDeal(
  companyId: number,
  event: string,
  deal: CrmDeal,
  extra: Record<string, any> = {}
): void {
  const plain: any = deal.toJSON();
  dispatchWebhookEvent(
    companyId,
    event,
    { ...plain, ...extra },
    { whatsappId: plain?.ticket?.whatsappId || null }
  );
}

async function addEvent(
  deal: CrmDeal,
  type: string,
  actorId: number | null,
  data: any = null,
  stages: { from?: number | null; to?: number | null } = {},
  transaction?: any
): Promise<void> {
  await CrmDealEvent.create(
    {
      companyId: deal.companyId,
      dealId: deal.id,
      contactId: deal.contactId,
      userId: actorId || null,
      type,
      fromStageId: stages.from ?? null,
      toStageId: stages.to ?? null,
      data
    } as any,
    { transaction }
  );
}

/** Só mantém valores de campos extras que existem no funil. */
function sanitizeFieldValues(
  pipeline: CrmPipeline,
  values: any
): Record<string, any> {
  const out: Record<string, any> = {};
  if (!values || typeof values !== "object") return out;
  (pipeline.customFields || []).forEach(field => {
    const raw = values[field.key];
    if (raw === undefined || raw === null || raw === "") return;
    if (field.type === "number") {
      const n = Number(String(raw).replace(",", "."));
      if (Number.isFinite(n)) out[field.key] = n;
    } else {
      out[field.key] = String(raw).trim().slice(0, 500);
    }
  });
  return out;
}

/** Aceita número, "116990.50" ou formato brasileiro "116.990,50". */
export const parseValue = (v: any): number => {
  if (v === undefined || v === null || v === "") return 0;
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const str = String(v).replace(/[^\d.,-]/g, "");
  const normalized = str.includes(",")
    ? str.replace(/\./g, "").replace(",", ".")
    : str;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
};

const parseDate = (v: any): string | null => {
  if (!v) return null;
  const s = String(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};

async function assertUser(
  companyId: number,
  userId: any
): Promise<number | null> {
  if (userId === undefined || userId === null || userId === "") return null;
  const user = await User.findOne({ where: { id: Number(userId), companyId } });
  if (!user) throw new AppError("ERR_CRM_USER_NOT_FOUND", 404);
  return user.id;
}

/** Reordena a etapa colocando o negócio na posição `index`. */
async function placeInStage(
  deal: CrmDeal,
  stageId: number,
  index: number | null,
  transaction: any
): Promise<void> {
  const others = await CrmDeal.findAll({
    where: { stageId, id: { [Op.ne]: deal.id } },
    attributes: ["id", "position"],
    order: [
      ["position", "ASC"],
      ["id", "DESC"]
    ],
    transaction
  });
  const at =
    index === null || index === undefined || index < 0
      ? 0
      : Math.min(index, others.length);
  const ordered = [...others.slice(0, at), deal, ...others.slice(at)];
  for (let i = 0; i < ordered.length; i += 1) {
    if (ordered[i].position !== i || ordered[i].id === deal.id) {
      // eslint-disable-next-line no-await-in-loop
      await CrmDeal.update(
        { position: i },
        { where: { id: ordered[i].id }, transaction }
      );
    }
  }
}

export interface DealInput {
  pipelineId?: number;
  stageId?: number;
  contactId?: number;
  ticketId?: number | null;
  userId?: number | null;
  title?: string;
  value?: any;
  source?: string;
  expectedCloseAt?: string | null;
  notes?: string | null;
  customFields?: Record<string, any>;
  lostReason?: string | null;
}

export async function createDeal(
  companyId: number,
  actorId: number,
  data: DealInput,
  opts?: DealOpts
): Promise<CrmDeal> {
  await ensureDefaultPipelines(companyId);

  const pipeline = await CrmPipeline.findOne({
    where: { id: Number(data.pipelineId), companyId },
    include: [{ model: CrmStage }]
  });
  if (!pipeline) throw new AppError("ERR_CRM_PIPELINE_NOT_FOUND", 404);
  const stages = (pipeline.stages || []).sort(
    (a, b) => a.position - b.position
  );

  const stage = data.stageId
    ? stages.find(s => s.id === Number(data.stageId))
    : stages.find(s => s.kind === "open");
  if (!stage) throw new AppError("ERR_CRM_STAGE_NOT_FOUND", 404);

  const contact = await Contact.findOne({
    where: { id: Number(data.contactId), companyId }
  });
  if (!contact) throw new AppError("ERR_CRM_CONTACT_REQUIRED", 400);

  let ticketId: number | null = null;
  if (data.ticketId) {
    const ticket = await Ticket.findOne({
      where: { id: Number(data.ticketId), companyId }
    });
    if (ticket) ticketId = ticket.id;
  }

  const lostReason = String(data.lostReason || "").trim();
  if (stage.kind === "lost" && !lostReason) {
    throw new AppError("ERR_CRM_LOST_REASON_REQUIRED", 400);
  }

  const userId =
    data.userId === undefined
      ? actorId
      : await assertUser(companyId, data.userId);
  const now = new Date();

  const dealId = await sequelize.transaction(async t => {
    const deal = await CrmDeal.create(
      {
        companyId,
        pipelineId: pipeline.id,
        stageId: stage.id,
        contactId: contact.id,
        ticketId,
        userId,
        title:
          String(data.title || "").trim() || contact.name || contact.number,
        value: parseValue(data.value),
        status: stage.kind,
        lostReason: stage.kind === "lost" ? lostReason : null,
        source: SOURCES.includes(String(data.source))
          ? data.source
          : ticketId
            ? "conversa"
            : "manual",
        expectedCloseAt: parseDate(data.expectedCloseAt),
        notes: data.notes ? String(data.notes) : null,
        customFields: sanitizeFieldValues(pipeline, data.customFields),
        position: 0,
        stageEnteredAt: now,
        closedAt: stage.kind === "open" ? null : now
      } as any,
      { transaction: t }
    );
    await placeInStage(deal, stage.id, 0, t);
    await addEvent(
      deal,
      "created",
      actorId,
      { stageName: stage.name },
      { to: stage.id },
      t
    );
    return deal.id;
  });

  const deal = await loadDeal(companyId, dealId);
  emitDeal(companyId, "create", deal);
  dispatchDeal(companyId, "deal.created", deal);
  if (deal.status === "won") dispatchDeal(companyId, "deal.won", deal);
  if (deal.status === "lost") dispatchDeal(companyId, "deal.lost", deal);
  fireFlowTrigger(companyId, "created", deal, opts);
  if (deal.status === "won") fireFlowTrigger(companyId, "won", deal, opts);
  if (deal.status === "lost") fireFlowTrigger(companyId, "lost", deal, opts);
  logger.info(
    `[CRM] negócio ${deal.id} criado no funil "${pipeline.name}" (contato ${contact.id}) por usuário ${actorId}`
  );
  return deal;
}

const TRACKED_FIELDS: Record<string, string> = {
  title: "Título",
  value: "Valor",
  source: "Origem",
  expectedCloseAt: "Previsão de fechamento",
  notes: "Observações",
  customFields: "Campos extras"
};

export async function updateDeal(
  companyId: number,
  actorId: number,
  dealId: number,
  data: DealInput
): Promise<CrmDeal> {
  const deal = await loadDeal(companyId, dealId);
  const pipeline = await CrmPipeline.findOne({
    where: { id: deal.pipelineId, companyId }
  });

  const ownerBefore = deal.userId;
  const patch: any = {};
  if (data.title !== undefined) {
    const title = String(data.title || "").trim();
    if (!title) throw new AppError("ERR_CRM_DEAL_TITLE_REQUIRED", 400);
    patch.title = title;
  }
  if (data.value !== undefined) patch.value = parseValue(data.value);
  if (data.source !== undefined && SOURCES.includes(String(data.source))) {
    patch.source = data.source;
  }
  if (data.expectedCloseAt !== undefined) {
    patch.expectedCloseAt = parseDate(data.expectedCloseAt);
  }
  if (data.notes !== undefined)
    patch.notes = data.notes ? String(data.notes) : null;
  if (data.customFields !== undefined && pipeline) {
    patch.customFields = sanitizeFieldValues(pipeline, data.customFields);
  }
  if (data.lostReason !== undefined && deal.status === "lost") {
    const reason = String(data.lostReason || "").trim();
    if (!reason) throw new AppError("ERR_CRM_LOST_REASON_REQUIRED", 400);
    patch.lostReason = reason;
  }

  let assignedTo: number | null | undefined;
  if (data.userId !== undefined) {
    assignedTo = await assertUser(companyId, data.userId);
    if (assignedTo !== deal.userId) patch.userId = assignedTo;
  }

  const changed = Object.keys(TRACKED_FIELDS).filter(
    k =>
      patch[k] !== undefined &&
      JSON.stringify(patch[k]) !== JSON.stringify((deal as any)[k])
  );

  await sequelize.transaction(async t => {
    await deal.update(patch, { transaction: t });
    if (changed.length) {
      await addEvent(
        deal,
        "updated",
        actorId,
        { fields: changed.map(k => TRACKED_FIELDS[k]) },
        {},
        t
      );
    }
    if (patch.userId !== undefined) {
      const user = patch.userId
        ? await User.findByPk(patch.userId, { transaction: t })
        : null;
      await addEvent(
        deal,
        "assigned",
        actorId,
        { userName: user?.name || null },
        {},
        t
      );
    }
  });

  const fresh = await loadDeal(companyId, dealId);
  emitDeal(companyId, "update", fresh, ownerBefore);
  return fresh;
}

/**
 * Move o negócio de etapa (inclusive para outro funil). Etapa "perdido" exige
 * motivo. Atualiza status/closedAt, histórico, tempo real e webhooks.
 */
export async function moveDeal(
  companyId: number,
  actorId: number,
  dealId: number,
  input: { stageId: number; index?: number | null; lostReason?: string | null },
  opts?: DealOpts
): Promise<CrmDeal> {
  const deal = await loadDeal(companyId, dealId);
  const target = await CrmStage.findOne({
    where: { id: Number(input.stageId), companyId },
    include: [{ model: CrmPipeline }]
  });
  if (!target) throw new AppError("ERR_CRM_STAGE_NOT_FOUND", 404);

  const fromStage = deal.stage;
  const fromPipelineId = deal.pipelineId;
  const sameStage = target.id === deal.stageId;
  const reason = String(input.lostReason || "").trim();
  if (!sameStage && target.kind === "lost" && !reason) {
    throw new AppError("ERR_CRM_LOST_REASON_REQUIRED", 400);
  }

  const now = new Date();
  await sequelize.transaction(async t => {
    if (!sameStage) {
      const patch: any = {
        stageId: target.id,
        pipelineId: target.pipelineId,
        status: target.kind,
        stageEnteredAt: now,
        closedAt: target.kind === "open" ? null : now,
        lostReason: target.kind === "lost" ? reason : null
      };
      // Mudou de funil: descarta valores de campos que o novo funil não tem.
      if (target.pipelineId !== fromPipelineId && target.pipeline) {
        patch.customFields = sanitizeFieldValues(
          target.pipeline,
          deal.customFields
        );
      }
      await deal.update(patch, { transaction: t });

      const data: any = {
        fromStageName: fromStage?.name || null,
        toStageName: target.name
      };
      if (target.pipelineId !== fromPipelineId && target.pipeline?.name) {
        data.pipelineName = target.pipeline.name;
      }
      await addEvent(
        deal,
        "stage_changed",
        actorId,
        data,
        { from: fromStage?.id, to: target.id },
        t
      );
      if (target.kind === "won")
        await addEvent(deal, "won", actorId, null, { to: target.id }, t);
      if (target.kind === "lost") {
        await addEvent(deal, "lost", actorId, { reason }, { to: target.id }, t);
      }
      if (target.kind === "open" && fromStage && fromStage.kind !== "open") {
        await addEvent(deal, "reopened", actorId, null, { to: target.id }, t);
      }
    }
    await placeInStage(deal, target.id, input.index ?? 0, t);
  });

  const fresh = await loadDeal(companyId, dealId);
  emitDeal(companyId, "update", fresh);
  if (!sameStage) {
    const fromInfo = fromStage
      ? {
          fromStage: {
            id: fromStage.id,
            name: fromStage.name,
            kind: fromStage.kind
          }
        }
      : {};
    dispatchDeal(companyId, "deal.stage_changed", fresh, fromInfo);
    if (target.kind === "won")
      dispatchDeal(companyId, "deal.won", fresh, fromInfo);
    if (target.kind === "lost")
      dispatchDeal(companyId, "deal.lost", fresh, fromInfo);
    fireFlowTrigger(companyId, "stage_changed", fresh, opts);
    if (target.kind === "won") fireFlowTrigger(companyId, "won", fresh, opts);
    if (target.kind === "lost") fireFlowTrigger(companyId, "lost", fresh, opts);
  }
  return fresh;
}

export async function addNote(
  companyId: number,
  actorId: number,
  dealId: number,
  text: string
): Promise<CrmDealEvent> {
  const deal = await loadDeal(companyId, dealId);
  const body = String(text || "").trim();
  if (!body) throw new AppError("ERR_CRM_NOTE_REQUIRED", 400);
  await addEvent(deal, "note", actorId, { text: body.slice(0, 5000) });
  emitDeal(companyId, "update", deal);
  return CrmDealEvent.findOne({
    where: { dealId: deal.id },
    order: [["id", "DESC"]],
    include: [{ model: User, attributes: ["id", "name"] }]
  });
}

export async function deleteDeal(
  companyId: number,
  dealId: number
): Promise<void> {
  const deal = await loadDeal(companyId, dealId);
  const { id, pipelineId, userId, contact } = deal;
  await deal.destroy();
  emitDeal(companyId, "delete", { id, pipelineId, userId, contact });
}

export async function getDealEvents(
  companyId: number,
  dealId: number
): Promise<CrmDealEvent[]> {
  await loadDeal(companyId, dealId);
  return CrmDealEvent.findAll({
    where: { dealId, companyId },
    include: [{ model: User, attributes: ["id", "name"] }],
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"]
    ],
    limit: 200
  });
}

export async function listContactDeals(
  companyId: number,
  contactId: number,
  access?: Access
): Promise<CrmDeal[]> {
  const deals = await CrmDeal.findAll({
    where: {
      companyId,
      contactId,
      [Op.and]: asWhere(access ? dealSql(access) : null)
    },
    include: DEAL_INCLUDE,
    order: [["updatedAt", "DESC"]]
  });
  // Abertos primeiro; depois os fechados mais recentes.
  return deals.sort(
    (a, b) => Number(a.status !== "open") - Number(b.status !== "open")
  );
}

export interface BoardFilters {
  userId?: number | null;
  search?: string;
  closedDays?: number;
  access?: Access; // alcance de quem está olhando
}

/**
 * Quadro do funil: etapas com seus negócios, contagem e soma de valores.
 * Etapas finais (ganho/perdido) mostram só os fechados nos últimos N dias.
 */
export async function getBoard(
  companyId: number,
  pipelineId: number,
  filters: BoardFilters
): Promise<any> {
  await ensureDefaultPipelines(companyId);
  const pipeline = await CrmPipeline.findOne({
    where: { id: pipelineId, companyId },
    include: [{ model: CrmStage }],
    order: [[{ model: CrmStage, as: "stages" }, "position", "ASC"]]
  });
  if (!pipeline) throw new AppError("ERR_CRM_PIPELINE_NOT_FOUND", 404);

  const closedDays = Math.max(
    1,
    Math.min(Number(filters.closedDays) || 30, 3650)
  );
  const since = new Date(Date.now() - closedDays * 24 * 60 * 60 * 1000);

  const scope = asWhere(filters.access ? dealSql(filters.access) : null);
  const where: WhereOptions = {
    companyId,
    pipelineId,
    [Op.and]: scope,
    [Op.or]: [{ status: "open" }, { closedAt: { [Op.gte]: since } }]
  } as any;
  if (filters.userId) (where as any).userId = filters.userId;

  const search = String(filters.search || "").trim();
  if (search) {
    const like = `%${search}%`;
    (where as any)[Op.and] = [
      ...scope,
      {
        [Op.or]: [
          { title: { [Op.iLike]: like } },
          { "$contact.name$": { [Op.iLike]: like } },
          { "$contact.number$": { [Op.iLike]: like } }
        ]
      }
    ];
  }

  const deals = await CrmDeal.findAll({
    where,
    include: DEAL_INCLUDE,
    order: [
      ["position", "ASC"],
      ["id", "DESC"]
    ],
    limit: 2000
  });

  const stages = (pipeline.stages || []).map(stage => {
    const list = deals.filter(d => d.stageId === stage.id);
    const total = list.reduce((sum, d) => sum + Number(d.value || 0), 0);
    return {
      ...stage.toJSON(),
      count: list.length,
      total,
      deals: list.slice(0, 300)
    };
  });

  return { pipeline: pipeline.toJSON(), closedDays, stages };
}
