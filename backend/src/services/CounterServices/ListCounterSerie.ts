import { col, fn, Op, QueryTypes } from "sequelize";
import sequelize from "../../database";
import Counter from "../../models/Counter";

export type TicketCounterSeries = {
  field: string;
  start: Date;
  end: Date;
  counters: (Counter | { time: any; counter: any })[];
};

/** Agrupamento do gráfico conforme o tamanho do período. */
function groupFieldFor(start: Date, end: Date): string {
  const daysBetween = Math.floor(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysBetween < 3) return "timestamp";
  if (daysBetween < 8) return "hour";
  if (daysBetween < 10) return "three_hours";
  if (daysBetween < 30) return "six_hours";
  if (daysBetween < 90) return "twelve_hours";
  return "day";
}

const TRACKING_FIELD: Record<string, string> = {
  "ticket-create": "createdAt",
  "ticket-accept": "startedAt",
  "ticket-close": "finishedAt"
};

const bucketSql = (field: string, column: string): string => {
  const utc = `${column} AT TIME ZONE 'UTC'`;
  const hours: Record<string, number> = {
    hour: 1,
    three_hours: 3,
    six_hours: 6,
    twelve_hours: 12
  };
  if (field === "day") return `DATE(${utc})`;
  if (hours[field]) {
    const n = hours[field];
    return `(DATE_TRUNC('day', ${utc}) + INTERVAL '1 hour' * DIV(EXTRACT(HOUR FROM ${utc})::numeric, ${n}) * ${n}) AT TIME ZONE 'UTC'`;
  }
  return `DATE_TRUNC('hour', ${column}) + INTERVAL '30 minutes' * DIV(EXTRACT(MINUTE FROM ${column})::numeric, 30)`;
};

/**
 * Mesma série do painel, mas só com as conversas de um setor. Os contadores
 * prontos são da empresa inteira, então aqui conta pelos atendimentos.
 * Transferência não fica registrada por atendimento: volta vazia.
 */
export async function listScopedSerie(
  companyId: number,
  serie: string,
  start: Date,
  end: Date,
  scopeSql: string
): Promise<TicketCounterSeries> {
  const field = groupFieldFor(start, end);
  const column = TRACKING_FIELD[serie];
  if (!column) return { field, start, end, counters: [] };
  const counters: any[] = await sequelize.query(
    `SELECT ${bucketSql(field, `"TicketTraking"."${column}"`)} AS "time", COUNT(*) AS "counter"
       FROM "TicketTraking"
      WHERE "TicketTraking"."companyId" = :companyId
        AND "TicketTraking"."${column}" BETWEEN :start AND :end
        AND ${scopeSql}
      GROUP BY 1 ORDER BY 1`,
    { replacements: { companyId, start, end }, type: QueryTypes.SELECT }
  );
  return { field, start, end, counters };
}

export async function listCounterSerie(
  companyId: number,
  serie: string,
  start: Date,
  end: Date
): Promise<TicketCounterSeries> {
  const where = {
    companyId,
    serie,
    timestamp: {
      [Op.gte]: start,
      [Op.lte]: end
    }
  };

  const groupByField = groupFieldFor(start, end);

  const counters = await Counter.findAll({
    where,
    attributes: [
      [col(groupByField), "time"],
      [fn("SUM", col("value")), "counter"]
    ],
    order: [[groupByField, "ASC"]],
    group: [groupByField]
  });

  return {
    field: groupByField,
    start,
    end,
    counters
  };
}
