import sequelize from "../../database";
import AppError from "../../errors/AppError";
import CrmPipeline, { CrmCustomField } from "../../models/CrmPipeline";
import CrmStage, { CrmStageKind } from "../../models/CrmStage";
import CrmDeal from "../../models/CrmDeal";
import { CRM_PIPELINE_BLUEPRINT } from "./crmBlueprint";
import { logger } from "../../utils/logger";

const STAGE_KINDS: CrmStageKind[] = ["open", "won", "lost"];
const FIELD_TYPES = ["text", "number", "date", "select"];

/**
 * Cria os funis padrão na primeira vez que a empresa usa o CRM (só quando ela
 * ainda não tem nenhum funil). Idempotente.
 */
export async function ensureDefaultPipelines(companyId: number): Promise<void> {
  const count = await CrmPipeline.count({ where: { companyId } });
  if (count > 0) return;

  await sequelize.transaction(async t => {
    // Revalida dentro da transação (duas abas abrindo o CRM ao mesmo tempo).
    const again = await CrmPipeline.count({
      where: { companyId },
      transaction: t
    });
    if (again > 0) return;

    for (let p = 0; p < CRM_PIPELINE_BLUEPRINT.length; p += 1) {
      const bp = CRM_PIPELINE_BLUEPRINT[p];
      // eslint-disable-next-line no-await-in-loop
      const pipeline = await CrmPipeline.create(
        {
          companyId,
          key: bp.key,
          name: bp.name,
          color: bp.color,
          position: p,
          isActive: true,
          customFields: bp.customFields,
          lostReasons: bp.lostReasons
        } as any,
        { transaction: t }
      );
      for (let s = 0; s < bp.stages.length; s += 1) {
        const st = bp.stages[s];
        // eslint-disable-next-line no-await-in-loop
        await CrmStage.create(
          {
            companyId,
            pipelineId: pipeline.id,
            name: st.name,
            color: st.color,
            kind: st.kind,
            position: s
          } as any,
          { transaction: t }
        );
      }
    }
  });
  logger.info(`[CRM] funis padrão criados para a empresa ${companyId}`);
}

/** Lista os funis (com etapas ordenadas). */
export async function listPipelines(
  companyId: number,
  includeInactive = false
): Promise<CrmPipeline[]> {
  await ensureDefaultPipelines(companyId);
  return CrmPipeline.findAll({
    where: includeInactive ? { companyId } : { companyId, isActive: true },
    include: [{ model: CrmStage }],
    order: [
      ["position", "ASC"],
      ["id", "ASC"],
      [{ model: CrmStage, as: "stages" }, "position", "ASC"]
    ]
  });
}

export async function getPipeline(
  companyId: number,
  pipelineId: number
): Promise<CrmPipeline> {
  const pipeline = await CrmPipeline.findOne({
    where: { id: pipelineId, companyId },
    include: [{ model: CrmStage }],
    order: [[{ model: CrmStage, as: "stages" }, "position", "ASC"]]
  });
  if (!pipeline) throw new AppError("ERR_CRM_PIPELINE_NOT_FOUND", 404);
  return pipeline;
}

const slug = (s: string): string =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 40);

/** Valida e normaliza os campos extras do funil. */
export function sanitizeCustomFields(input: any): CrmCustomField[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: CrmCustomField[] = [];
  input.forEach((f: any) => {
    const label = String(f?.label || "").trim();
    if (!label) return;
    let key = slug(f?.key || label) || `campo_${out.length + 1}`;
    while (seen.has(key)) key = `${key}_${out.length + 1}`;
    seen.add(key);
    const type = FIELD_TYPES.includes(f?.type) ? f.type : "text";
    const field: CrmCustomField = { key, label, type };
    if (type === "select") {
      field.options = (Array.isArray(f?.options) ? f.options : [])
        .map((o: any) => String(o || "").trim())
        .filter(Boolean);
    }
    out.push(field);
  });
  return out;
}

const sanitizeReasons = (input: any): string[] =>
  Array.from(
    new Set(
      (Array.isArray(input) ? input : [])
        .map((r: any) => String(r || "").trim())
        .filter(Boolean)
    )
  );

interface PipelineInput {
  name?: string;
  color?: string;
  isActive?: boolean;
  customFields?: any;
  lostReasons?: any;
}

/**
 * Cria um funil novo já com as etapas mínimas: uma etapa aberta, "Ganho" e
 * "Perdido" (editáveis depois).
 */
export async function createPipeline(
  companyId: number,
  data: PipelineInput
): Promise<CrmPipeline> {
  const name = String(data.name || "").trim();
  if (!name) throw new AppError("ERR_CRM_PIPELINE_NAME_REQUIRED", 400);
  const position = await CrmPipeline.count({ where: { companyId } });

  const pipelineId = await sequelize.transaction(async t => {
    const pipeline = await CrmPipeline.create(
      {
        companyId,
        name,
        color: data.color || "#2E5D8C",
        position,
        isActive: true,
        customFields: sanitizeCustomFields(data.customFields),
        lostReasons: sanitizeReasons(data.lostReasons).length
          ? sanitizeReasons(data.lostReasons)
          : ["Sem retorno do cliente", "Outro"]
      } as any,
      { transaction: t }
    );
    const defaults = [
      { name: "Novo", kind: "open", color: "#64B5F6" },
      { name: "Ganho", kind: "won", color: "#2E7D32" },
      { name: "Perdido", kind: "lost", color: "#C62828" }
    ];
    for (let i = 0; i < defaults.length; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await CrmStage.create(
        {
          companyId,
          pipelineId: pipeline.id,
          position: i,
          ...defaults[i]
        } as any,
        { transaction: t }
      );
    }
    return pipeline.id;
  });
  return getPipeline(companyId, pipelineId);
}

export async function updatePipeline(
  companyId: number,
  pipelineId: number,
  data: PipelineInput
): Promise<CrmPipeline> {
  const pipeline = await getPipeline(companyId, pipelineId);
  const patch: any = {};
  if (data.name !== undefined) {
    const name = String(data.name || "").trim();
    if (!name) throw new AppError("ERR_CRM_PIPELINE_NAME_REQUIRED", 400);
    patch.name = name;
  }
  if (data.color !== undefined) patch.color = data.color;
  if (data.isActive !== undefined) patch.isActive = !!data.isActive;
  if (data.customFields !== undefined) {
    patch.customFields = sanitizeCustomFields(data.customFields);
  }
  if (data.lostReasons !== undefined) {
    patch.lostReasons = sanitizeReasons(data.lostReasons);
  }
  await pipeline.update(patch);
  return getPipeline(companyId, pipelineId);
}

/** Exclui o funil só se não tiver negócios; senão, peça para desativar. */
export async function deletePipeline(
  companyId: number,
  pipelineId: number
): Promise<void> {
  const pipeline = await getPipeline(companyId, pipelineId);
  const deals = await CrmDeal.count({ where: { pipelineId: pipeline.id } });
  if (deals > 0) throw new AppError("ERR_CRM_PIPELINE_HAS_DEALS", 400);
  await pipeline.destroy();
}

export async function reorderPipelines(
  companyId: number,
  orderedIds: number[]
): Promise<void> {
  await sequelize.transaction(async t => {
    for (let i = 0; i < orderedIds.length; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await CrmPipeline.update(
        { position: i },
        { where: { id: orderedIds[i], companyId }, transaction: t }
      );
    }
  });
}

interface StageInput {
  name?: string;
  color?: string;
  kind?: string;
}

/** Garante que o funil continue com pelo menos 1 etapa de cada tipo. */
async function assertKindsRemain(
  pipelineId: number,
  exceptStageId: number,
  newKind: string | null
): Promise<void> {
  const stages = await CrmStage.findAll({ where: { pipelineId } });
  const remaining = stages
    .filter(s => s.id !== exceptStageId)
    .map(s => s.kind as string);
  if (newKind) remaining.push(newKind);
  STAGE_KINDS.forEach(kind => {
    if (!remaining.includes(kind)) {
      throw new AppError(
        `ERR_CRM_PIPELINE_NEEDS_${kind.toUpperCase()}_STAGE`,
        400
      );
    }
  });
}

export async function createStage(
  companyId: number,
  pipelineId: number,
  data: StageInput
): Promise<CrmStage> {
  const pipeline = await getPipeline(companyId, pipelineId);
  const name = String(data.name || "").trim();
  if (!name) throw new AppError("ERR_CRM_STAGE_NAME_REQUIRED", 400);
  const kind = STAGE_KINDS.includes(data.kind as any) ? data.kind : "open";

  // Etapas abertas entram antes das finais (ganho/perdido).
  const stages = pipeline.stages || [];
  const firstFinal = stages.findIndex(s => s.kind !== "open");
  const position =
    kind === "open" && firstFinal >= 0 ? firstFinal : stages.length;

  return sequelize.transaction(async t => {
    await Promise.all(
      stages
        .filter(s => s.position >= position)
        .map(s => s.update({ position: s.position + 1 }, { transaction: t }))
    );
    return CrmStage.create(
      {
        companyId,
        pipelineId,
        name,
        color: data.color || "#90A4AE",
        kind,
        position
      } as any,
      { transaction: t }
    );
  });
}

async function getStage(companyId: number, stageId: number): Promise<CrmStage> {
  const stage = await CrmStage.findOne({ where: { id: stageId, companyId } });
  if (!stage) throw new AppError("ERR_CRM_STAGE_NOT_FOUND", 404);
  return stage;
}

export async function updateStage(
  companyId: number,
  stageId: number,
  data: StageInput
): Promise<CrmStage> {
  const stage = await getStage(companyId, stageId);
  const patch: any = {};
  if (data.name !== undefined) {
    const name = String(data.name || "").trim();
    if (!name) throw new AppError("ERR_CRM_STAGE_NAME_REQUIRED", 400);
    patch.name = name;
  }
  if (data.color !== undefined) patch.color = data.color;
  if (data.kind !== undefined && data.kind !== stage.kind) {
    if (!STAGE_KINDS.includes(data.kind as any)) {
      throw new AppError("ERR_CRM_STAGE_INVALID_KIND", 400);
    }
    const deals = await CrmDeal.count({ where: { stageId: stage.id } });
    if (deals > 0) throw new AppError("ERR_CRM_STAGE_KIND_HAS_DEALS", 400);
    await assertKindsRemain(stage.pipelineId, stage.id, data.kind);
    patch.kind = data.kind;
  }
  await stage.update(patch);
  return stage;
}

/** Exclui a etapa só se estiver vazia e o funil mantiver aberta/ganho/perdido. */
export async function deleteStage(
  companyId: number,
  stageId: number
): Promise<void> {
  const stage = await getStage(companyId, stageId);
  const deals = await CrmDeal.count({ where: { stageId: stage.id } });
  if (deals > 0) throw new AppError("ERR_CRM_STAGE_HAS_DEALS", 400);
  await assertKindsRemain(stage.pipelineId, stage.id, null);
  await stage.destroy();
  const rest = await CrmStage.findAll({
    where: { pipelineId: stage.pipelineId },
    order: [["position", "ASC"]]
  });
  await Promise.all(rest.map((s, i) => s.update({ position: i })));
}

export async function reorderStages(
  companyId: number,
  pipelineId: number,
  orderedIds: number[]
): Promise<CrmPipeline> {
  const pipeline = await getPipeline(companyId, pipelineId);
  const ids = new Set((pipeline.stages || []).map(s => s.id));
  if (orderedIds.length !== ids.size || orderedIds.some(id => !ids.has(id))) {
    throw new AppError("ERR_CRM_STAGE_ORDER_INVALID", 400);
  }
  await sequelize.transaction(async t => {
    for (let i = 0; i < orderedIds.length; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await CrmStage.update(
        { position: i },
        { where: { id: orderedIds[i], pipelineId }, transaction: t }
      );
    }
  });
  return getPipeline(companyId, pipelineId);
}
