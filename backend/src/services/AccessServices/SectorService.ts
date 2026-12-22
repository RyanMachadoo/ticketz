import { QueryTypes, Transaction } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import Sector from "../../models/Sector";
import { Access, invalidateAccess, seesAll } from "./AccessService";

/** Setores: filas, funis, conexões e pessoas (22/12/2026). */

const LINKS = {
  queueIds: { table: "SectorQueues", column: "queueId", target: "Queues" },
  pipelineIds: {
    table: "SectorPipelines",
    column: "pipelineId",
    target: "CrmPipelines"
  },
  whatsappIds: {
    table: "SectorWhatsapps",
    column: "whatsappId",
    target: "Whatsapps"
  },
  userIds: { table: "SectorUsers", column: "userId", target: "Users" }
} as const;
type LinkKey = keyof typeof LINKS;
const KEYS = Object.keys(LINKS) as LinkKey[];

const numbers = (v: any): number[] =>
  Array.from(
    new Set(
      (Array.isArray(v) ? v : [])
        .map(Number)
        .filter(n => Number.isInteger(n) && n > 0)
    )
  );

/** Regrava os vínculos; ids de outra empresa são ignorados. */
async function setLink(
  sectorId: number,
  companyId: number,
  key: LinkKey,
  value: any,
  transaction: Transaction
): Promise<void> {
  const { table, column, target } = LINKS[key];
  await sequelize.query(`DELETE FROM "${table}" WHERE "sectorId" = :sectorId`, {
    replacements: { sectorId },
    transaction
  });
  const ids = numbers(value);
  if (!ids.length) return;
  await sequelize.query(
    `INSERT INTO "${table}" ("sectorId", "${column}")
     SELECT :sectorId, id FROM "${target}" WHERE id IN (:ids) AND "companyId" = :companyId`,
    { replacements: { sectorId, ids, companyId }, transaction }
  );
}

export async function listSectors(a: Access): Promise<any[]> {
  const sectors: any[] = await sequelize.query(
    `SELECT s.id, s.name, ${KEYS.map(
      k =>
        `COALESCE((SELECT json_agg(l."${LINKS[k].column}" ORDER BY l."${LINKS[k].column}") FROM "${LINKS[k].table}" l WHERE l."sectorId" = s.id), '[]'::json) AS "${k}"`
    ).join(", ")}
       FROM "Sectors" s WHERE s."companyId" = :companyId ORDER BY s.name`,
    { replacements: { companyId: a.companyId }, type: QueryTypes.SELECT }
  );
  return seesAll(a) ? sectors : sectors.filter(s => a.sectorIds.includes(s.id));
}

export async function saveSector(
  a: Access,
  id: number | null,
  data: any
): Promise<any> {
  const name = String(data?.name || "")
    .trim()
    .slice(0, 60);
  if (name.length < 2) throw new AppError("ERR_SECTOR_NAME_REQUIRED", 400);
  const sector = id
    ? await Sector.findOne({ where: { id, companyId: a.companyId } })
    : null;
  if (id && !sector) throw new AppError("ERR_SECTOR_NOT_FOUND", 404);
  const sectorId = await sequelize.transaction(async t => {
    const row = sector
      ? await sector.update({ name }, { transaction: t })
      : await Sector.create(
          { name, companyId: a.companyId },
          { transaction: t }
        );
    // eslint-disable-next-line no-restricted-syntax
    for (const key of KEYS) {
      if (data[key] !== undefined) {
        // eslint-disable-next-line no-await-in-loop
        await setLink(row.id, a.companyId, key, data[key], t);
      }
    }
    return row.id;
  });
  invalidateAccess();
  return (await listSectors(a)).find(s => s.id === sectorId);
}

export async function deleteSector(a: Access, id: number): Promise<void> {
  const count = await Sector.destroy({ where: { id, companyId: a.companyId } });
  if (!count) throw new AppError("ERR_SECTOR_NOT_FOUND", 404);
  invalidateAccess();
}

/** Setores de uma pessoa (cadastro de usuário). */
export async function setUserSectors(
  companyId: number,
  userId: number,
  sectorIds: any
): Promise<void> {
  const ids = numbers(sectorIds);
  await sequelize.transaction(async transaction => {
    await sequelize.query(`DELETE FROM "SectorUsers" WHERE "userId" = :userId`, {
      replacements: { userId },
      transaction
    });
    if (ids.length) {
      await sequelize.query(
        `INSERT INTO "SectorUsers" ("sectorId", "userId")
         SELECT id, :userId FROM "Sectors" WHERE id IN (:ids) AND "companyId" = :companyId`,
        { replacements: { userId, ids, companyId }, transaction }
      );
    }
  });
  invalidateAccess();
}

export async function sectorsByUser(
  companyId: number
): Promise<Record<number, number[]>> {
  const rows: any[] = await sequelize.query(
    `SELECT su."userId", su."sectorId" FROM "SectorUsers" su
       JOIN "Sectors" s ON s.id = su."sectorId" WHERE s."companyId" = :companyId`,
    { replacements: { companyId }, type: QueryTypes.SELECT }
  );
  return rows.reduce((acc: any, r) => {
    acc[r.userId] = (acc[r.userId] || []).concat(r.sectorId);
    return acc;
  }, {});
}
