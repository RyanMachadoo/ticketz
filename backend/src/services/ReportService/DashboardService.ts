import { Op, fn, col, WhereOptions, literal, QueryTypes } from "sequelize";
import Ticket from "../../models/Ticket";
import Queue from "../../models/Queue";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import User from "../../models/User";
import TicketTraking from "../../models/TicketTraking";
import sequelize from "../../database";
import {
  listCounterSerie,
  listScopedSerie,
  TicketCounterSeries
} from "../CounterServices/ListCounterSerie";
import { Access, seesAll, ticketSql } from "../AccessServices/AccessService";

type TicketTrackingStatistics = {
  avgWaitTime: number;
  avgServiceTime: number;
  totalClosed: number;
  newContacts: number;
};

export type DashboardDateRange = {
  date_from?: string;
  date_to?: string;
  hour_from?: string;
  hour_to?: string;
  tz?: string;
};

type TicketsStatisticsData = {
  ticketCounters: {
    create: TicketCounterSeries;
    accept: TicketCounterSeries;
    transfer: TicketCounterSeries;
    close: TicketCounterSeries;
  };
  ticketStatistics: {
    avgWaitTime: number;
    avgServiceTime: number;
    totalClosed: number;
  };
};

type UserStatistics = {
  id: number;
  name: string;
  avgWaitTime: number;
  avgServiceTime: number;
  totalTickets: number;
  openTickets: number;
  closedTickets: number;
  averageRating: number;
  online: boolean;
};

type UserReportData = {
  start: string;
  end: string;
  userReport: UserStatistics[];
};

/**
 * Alcance do painel (22/12/2026): quem não vê a empresa toda só soma as
 * conversas e as pessoas do setor dele.
 */
const trackingScope = (access: Access): string | null => {
  const sql = ticketSql(access, "st");
  return (
    sql &&
    `EXISTS (SELECT 1 FROM "Tickets" st WHERE st.id = "TicketTraking"."ticketId" AND ${sql})`
  );
};
const peopleScope = (access: Access): any =>
  seesAll(access) ? {} : { id: access.scope === "sector" ? access.teamIds : [access.userId] };

export async function calculateTicketStatistics(
  companyId: number,
  start: Date,
  end: Date,
  access: Access
): Promise<TicketTrackingStatistics> {
  const scope = trackingScope(access);
  const ticketScope = ticketSql(access, "t");
  const ticketStatistics = (await TicketTraking.findOne({
    attributes: [
      [fn("AVG", col("waitTime")), "avgWaitTime"],
      [fn("AVG", col("serviceTime")), "avgServiceTime"],
      [fn("COUNT", col("id")), "totalClosed"]
    ],
    where: {
      companyId,
      createdAt: {
        [Op.between]: [start, end]
      },
      finishedAt: {
        [Op.between]: [start, end]
      },
      ...(scope ? { [Op.and]: [literal(scope)] } : {})
    },
    raw: true
  })) as unknown as TicketTrackingStatistics;

  // force to numbers
  ticketStatistics.avgWaitTime = Number(ticketStatistics.avgWaitTime) || null;
  ticketStatistics.avgServiceTime =
    Number(ticketStatistics.avgServiceTime) || null;
  ticketStatistics.totalClosed = Number(ticketStatistics.totalClosed) || null;

  const countContactsQuery = `
  SELECT COUNT(*) AS count FROM (SELECT FROM (
    SELECT 
        t.id AS "ticketId",
        t."contactId",
        c."createdAt"
    FROM 
        "TicketTraking" tt
    JOIN 
        "Tickets" t ON tt."ticketId" = t.id
    JOIN 
        "Contacts" c ON t."contactId" = c.id
    WHERE 
        (tt."createdAt" BETWEEN :startDate AND :endDate)
        AND (tt."companyId" = :companyId)
        AND (tt."finishedAt" BETWEEN :startDate AND :endDate)
        AND (c."createdAt" BETWEEN :startDate AND :endDate)
        ${ticketScope ? `AND ${ticketScope}` : ""}
  ) counters_list GROUP BY "contactId") counters_totals
  `;

  const newContacts = (await sequelize.query(countContactsQuery, {
    replacements: {
      companyId,
      startDate: start,
      endDate: end
    },
    type: QueryTypes.SELECT
  })) as unknown as [{ count: number }];

  ticketStatistics.newContacts = Number(newContacts[0]?.count) || null;

  return ticketStatistics;
}

export async function ticketsStatusSummary(companyId: number, access: Access) {
  const scope = ticketSql(access);
  const where: WhereOptions<Ticket> = {
    companyId,
    status: {
      [Op.or]: ["open", "pending"]
    },
    ...(scope ? { [Op.and]: [literal(scope)] } : {})
  };

  const groupsEnabled =
    (await GetCompanySetting(companyId, "groupsTab", "disabled")) === "enabled";

  if (groupsEnabled) {
    where.isGroup = false;
  }

  const ticketsSummary = await Ticket.findAll({
    attributes: ["status", "queueId", [fn("COUNT", "*"), "count"]],
    where,
    include: [
      {
        model: Queue,
        attributes: ["id", "name", "color"],
        required: false
      }
    ],
    group: ["status", "queueId", "queue.id", "queue.name"]
  });

  return ticketsSummary;
}

export async function usersStatusSummary(companyId: number, access: Access) {
  const usersSummary = await User.findAll({
    attributes: [
      "id",
      "name",
      [
        literal(`(
          SELECT COUNT(*)
          FROM "UserSocketSessions"
          WHERE "UserSocketSessions"."userId" = "User"."id"
            AND "UserSocketSessions"."active" = true
        ) > 0`),
        "online"
      ],
      [fn("COUNT", col("tickets.id")), "openTicketsCount"]
    ],
    where: {
      companyId,
      ...peopleScope(access)
    },
    include: [
      {
        model: Ticket,
        as: "tickets",
        attributes: [],
        where: {
          status: "open"
        },
        required: false
      }
    ],
    group: ["User.id"]
  });

  return usersSummary;
}

export async function userReport(
  companyId: number,
  start: Date,
  end: Date,
  access: Access
) {
  const result = await User.findAll({
    attributes: [
      "id",
      "name",
      [fn("AVG", col("tickets.ticketTrakings.waitTime")), "avgWaitTime"],
      [fn("AVG", col("tickets.ticketTrakings.serviceTime")), "avgServiceTime"],
      [fn("COUNT", col("tickets.id")), "totalTickets"],
      [
        literal(`(
          SELECT COUNT(*)
          FROM "TicketTraking" AS tt
          JOIN "Tickets" AS t ON tt."ticketId" = t.id
          WHERE t."userId" = "User"."id"
            AND tt."startedAt" < :endDate
            AND (tt."finishedAt" > :endDate OR tt."finishedAt" IS NULL)
        )`),
        "openTickets"
      ],
      [
        literal(`(
          SELECT COUNT(*)
          FROM "TicketTraking" AS tt
          JOIN "Tickets" AS t ON tt."ticketId" = t.id
          WHERE t."userId" = "User"."id"
            AND tt."finishedAt" BETWEEN :startDate AND :endDate
        )`),
        "closedTickets"
      ],
      [
        literal(`(
          SELECT AVG("rate")
          FROM "UserRatings"
          WHERE "UserRatings"."userId" = "User"."id"
            AND "UserRatings"."createdAt" BETWEEN :startDate AND :endDate
        )`),
        "averageRating"
      ],
      [
        literal(`(
          SELECT COUNT(*)>0
          FROM "UserSocketSessions"
          WHERE "UserSocketSessions"."userId" = "User"."id"
            AND "UserSocketSessions"."active" = true
        )`),
        "online"
      ]
    ],
    where: {
      companyId,
      ...peopleScope(access)
    },
    include: [
      {
        model: Ticket,
        as: "tickets",
        attributes: [],
        required: false,
        include: [
          {
            model: TicketTraking,
            as: "ticketTrakings",
            attributes: [],
            where: {
              [Op.or]: [
                {
                  startedAt: { [Op.between]: [start, end] }
                },
                {
                  finishedAt: { [Op.between]: [start, end] }
                },
                {
                  startedAt: { [Op.lt]: end },
                  finishedAt: { [Op.gt]: end }
                },
                {
                  startedAt: { [Op.lt]: end },
                  finishedAt: null
                }
              ]
            }
          }
        ]
      }
    ],
    replacements: {
      startDate: start,
      endDate: end
    },
    group: ["User.id"]
  });

  return result as unknown[] as UserStatistics[];
}

export async function statusSummaryService(companyId: number, access: Access) {
  return {
    ticketsStatusSummary: await ticketsStatusSummary(companyId, access),
    usersStatusSummary: await usersStatusSummary(companyId, access)
  };
}

export async function ticketsStatisticsService(
  companyId: number,
  access: Access,
  params: DashboardDateRange
): Promise<TicketsStatisticsData> {
  let start: Date;
  let end = new Date();
  const tz = params.tz || "Z";

  if (params.date_from && params.date_to) {
    start = new Date(
      `${params.date_from}T${params?.hour_from || "00:00:00"}${tz}`
    );
    end = new Date(`${params.date_to}T${params?.hour_to || "23:59:59"}${tz}`);
  } else {
    throw new Error("Invalid date range");
  }

  const scope = trackingScope(access);
  const serie = (name: string) =>
    scope
      ? listScopedSerie(companyId, name, start, end, scope)
      : listCounterSerie(companyId, name, start, end);

  return {
    ticketCounters: {
      create: await serie("ticket-create"),
      accept: await serie("ticket-accept"),
      transfer: await serie("ticket-transfer"),
      close: await serie("ticket-close")
    },
    ticketStatistics: await calculateTicketStatistics(
      companyId,
      start,
      end,
      access
    )
  };
}

export async function usersReportService(
  companyId: number,
  access: Access,
  params: DashboardDateRange
): Promise<UserReportData> {
  let start: Date;
  let end = new Date();
  const tz = params.tz || "Z";

  if (params.date_from && params.date_to) {
    start = new Date(`${params.date_from}T00:00:00${tz}`);
    end = new Date(`${params.date_to}T23:59:59${tz}`);
  } else {
    throw new Error("Invalid date range");
  }

  return {
    start: params.date_from,
    end: params.date_to,
    userReport: await userReport(companyId, start, end, access)
  };
}
