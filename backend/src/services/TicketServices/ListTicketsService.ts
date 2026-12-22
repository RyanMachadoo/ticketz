import {
  Op,
  fn,
  where,
  col,
  Includeable,
  WhereOptions,
  literal
} from "sequelize";
import { startOfDay, endOfDay, parseISO } from "date-fns";

import { intersection, uniq } from "lodash";
import AppError from "../../errors/AppError";
import Ticket from "../../models/Ticket";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import Queue from "../../models/Queue";
import User from "../../models/User";
import {
  asWhere,
  getAccess,
  seesAll,
  ticketSql
} from "../AccessServices/AccessService";
import Tag from "../../models/Tag";
import TicketTag from "../../models/TicketTag";
import Whatsapp from "../../models/Whatsapp";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import ContactTag from "../../models/ContactTag";
import { fillTicketsWindow } from "../EvoHubServices/MetaWindowService";

interface Request {
  isSearch?: boolean;
  searchParam?: string;
  nextUpdatedAt?: string;
  status?: string;
  groups?: string;
  date?: string;
  updatedAt?: string;
  minUpdatedAt?: string;
  showAll?: string;
  userId: string;
  withUnreadMessages?: string;
  notClosed?: boolean;
  all?: boolean;
  queueIds: number[];
  contactId?: number;
  tags: number[];
  users: number[];
  companyId: number;
  // Visualização por pastas (17/12/2026)
  whatsappIds?: number[];
  userIds?: number[];
  filterQueueIds?: number[];
  noQueue?: boolean;
  allQueues?: boolean;
}

interface Response {
  tickets: Ticket[];
  count: number | null;
}

const ListTicketsService = async ({
  isSearch = false,
  searchParam = "",
  nextUpdatedAt,
  queueIds,
  contactId,
  tags,
  users,
  status,
  groups,
  date,
  updatedAt,
  minUpdatedAt,
  showAll,
  userId,
  withUnreadMessages,
  notClosed,
  all,
  companyId,
  whatsappIds,
  userIds,
  filterQueueIds,
  noQueue,
  allQueues
}: Request): Promise<Response> => {
  let ticketId: number;

  if (/^\d{8}-\d+$/.test(searchParam)) {
    const parts = searchParam.split("-");
    ticketId = parseInt(parts[1], 10);
  }

  if (Number(searchParam)) {
    ticketId = Number(searchParam);
  }

  if (ticketId) {
    searchParam = "";
  }

  if (
    (searchParam.trim().startsWith('"') && searchParam.trim().endsWith('"')) ||
    (searchParam.trim().startsWith("'") && searchParam.trim().endsWith("'"))
  ) {
    searchParam = searchParam.trim().slice(1, -1);
  }

  const groupsTab =
    !isSearch &&
    (await GetCompanySetting(companyId, "groupsTab", "disabled")) === "enabled";

  const access = await getAccess(Number(userId));
  const seesEverything = seesAll(access);

  // Alcance do perfil (22/12/2026): só as dele e as aguardando sem dono das
  // filas dele; as dos setores dele; ou todas. Vale para qualquer filtro.
  const andedOrs: WhereOptions<Ticket>[] = seesEverything
    ? [{ [Op.or]: [{ userId }, { status: "pending" }] }]
    : asWhere(ticketSql(access));

  let whereCondition: any = seesEverything
    ? {
        [Op.and]: andedOrs,
        queueId: { [Op.or]: [queueIds, null] }
      }
    : { [Op.and]: andedOrs };

  if (groupsTab) {
    whereCondition.isGroup = groups === "true";
  }
  let includeCondition: Includeable[];

  includeCondition = [
    {
      model: Contact,
      as: "contact",
      include: ["tags", "extraInfo"],
      attributes: ["id", "name", "number", "email", "profilePicUrl", "presence"]
    },
    {
      model: Queue,
      as: "queue",
      attributes: ["id", "name", "color"]
    },
    {
      model: User,
      as: "user",
      attributes: ["id", "name"]
    },
    {
      model: Tag,
      as: "tags",
      attributes: ["id", "name", "color"]
    },
    {
      model: Whatsapp,
      as: "whatsapp",
      attributes: ["id", "name", "channel"]
    }
  ];

  if (showAll === "true" && seesEverything) {
    andedOrs.length = 0;
    // allQueues: admin vendo a empresa inteira (pastas), sem depender das
    // filas marcadas no seletor.
    whereCondition = {
      [Op.and]: andedOrs,
      queueId: { [Op.or]: [queueIds, null] }
    };
    if (allQueues) {
      delete whereCondition.queueId;
    }
    if (groupsTab) {
      whereCondition.isGroup = groups === "true";
    }
  }

  if (status) {
    whereCondition = {
      ...whereCondition,
      status
    };
  }

  // Filtros das pastas: sempre somados (AND) à visibilidade acima, então
  // nunca mostram conversas que o usuário já não poderia ver.
  if (Array.isArray(whatsappIds) && whatsappIds.length > 0) {
    andedOrs.push({ whatsappId: { [Op.in]: whatsappIds } });
  }
  if (Array.isArray(filterQueueIds) && filterQueueIds.length > 0) {
    andedOrs.push({ queueId: { [Op.in]: filterQueueIds } });
  }
  if (noQueue) {
    andedOrs.push({ queueId: null });
  }

  if (searchParam) {
    const sanitizedSearchParam = searchParam.toLocaleLowerCase().trim();

    includeCondition = [
      ...includeCondition,
      {
        model: Message,
        as: "messages",
        attributes: ["id", "body"],
        where: {
          body: where(
            fn("LOWER", col("body")),
            "LIKE",
            `%${sanitizedSearchParam}%`
          )
        },
        required: false,
        duplicating: false
      }
    ];

    andedOrs.push({
      [Op.or]: [
        {
          "$contact.name$": where(
            fn("LOWER", col("contact.name")),
            "LIKE",
            `%${sanitizedSearchParam}%`
          )
        },
        { "$contact.number$": { [Op.like]: `%${sanitizedSearchParam}%` } },
        {
          "$message.body$": where(
            fn("LOWER", col("body")),
            "LIKE",
            `%${sanitizedSearchParam}%`
          )
        }
      ]
    });
  }

  if (date) {
    whereCondition = {
      [Op.and]: andedOrs,
      createdAt: {
        [Op.between]: [+startOfDay(parseISO(date)), +endOfDay(parseISO(date))]
      }
    };
  }

  if (updatedAt) {
    whereCondition = {
      [Op.and]: andedOrs,
      updatedAt: {
        [Op.between]: [
          +startOfDay(parseISO(updatedAt)),
          +endOfDay(parseISO(updatedAt))
        ]
      }
    };
  }

  if (withUnreadMessages === "true") {
    whereCondition = {
      ...whereCondition,
      unreadMessages: { [Op.gt]: 0 }
    };
  }

  if (Array.isArray(tags) && tags.length > 0) {
    const ticketsTagFilter: number[][] = [];
    const contactsTagFilter: number[][] = [];
    // eslint-disable-next-line no-restricted-syntax
    for await (const tag of tags) {
      const ticketTags = await TicketTag.findAll({
        where: { tagId: tag }
      });
      if (ticketTags) {
        ticketsTagFilter.push(ticketTags.map(t => t.ticketId));
      }

      const contactTags = await ContactTag.findAll({
        where: { tagId: tag }
      });

      if (contactTags) {
        contactsTagFilter.push(contactTags.map(c => c.contactId));
      }
    }

    const ticketsIntersection: number[] = intersection(...ticketsTagFilter);
    const contactsIntersection: number[] = intersection(...contactsTagFilter);

    andedOrs.push({
      [Op.or]: [
        {
          id: { [Op.in]: ticketsIntersection }
        },
        {
          contactId: { [Op.in]: contactsIntersection }
        }
      ]
    });
  }

  if (contactId) {
    whereCondition = {
      ...whereCondition,
      contactId
    };
  }

  if (ticketId) {
    whereCondition = {
      ...whereCondition,
      id: ticketId
    };
  }

  // Atendentes: conversas de QUALQUER um dos selecionados. (Antes era a
  // interseção — com 2+ atendentes a lista vinha sempre vazia.)
  const allUserIds = uniq([
    ...(Array.isArray(users) ? users : []),
    ...(Array.isArray(userIds) ? userIds : [])
  ])
    .map(Number)
    .filter(n => Number.isInteger(n) && n > 0);
  if (allUserIds.length > 0) {
    andedOrs.push({ userId: { [Op.in]: allUserIds } });
  }

  const limit = all ? undefined : 40;

  if (!all && nextUpdatedAt) {
    const parsedNextUpdatedAt = new Date(nextUpdatedAt);

    if (Number.isNaN(parsedNextUpdatedAt.getTime())) {
      throw new AppError("ERR_INVALID_NEXT_UPDATED_AT", 400);
    }

    andedOrs.push({
      updatedAt: { [Op.lt]: parsedNextUpdatedAt }
    });
  }

  if (minUpdatedAt) {
    const parsedMinUpdatedAt = new Date(minUpdatedAt);

    if (Number.isNaN(parsedMinUpdatedAt.getTime())) {
      throw new AppError("ERR_INVALID_MIN_UPDATED_AT", 400);
    }

    andedOrs.push({
      updatedAt: { [Op.gte]: parsedMinUpdatedAt }
    });
  }

  if (notClosed) {
    whereCondition = {
      ...whereCondition,
      status: { [Op.ne]: "closed" }
    };
  }

  whereCondition = {
    ...whereCondition,
    companyId
  };

  const tickets = await Ticket.findAll({
    where: whereCondition,
    include: includeCondition,
    attributes: {
      include: [
        // Tempo de espera: data da última mensagem do cliente ainda sem
        // resposta (null quando a última mensagem foi nossa).
        [
          literal(`(
            SELECT CASE WHEN m."fromMe" THEN NULL ELSE m."createdAt" END
            FROM "Messages" m
            WHERE m."ticketId" = "Ticket"."id" AND m."isDeleted" IS NOT TRUE
            ORDER BY m."createdAt" DESC
            LIMIT 1
          )`),
          "waitingSince"
        ]
      ]
    },
    limit,
    order: [
      ["updatedAt", "DESC"],
      ["id", "DESC"]
    ],
    subQuery: false
  });

  // Conexões oficiais: até quando a janela de 24h da Meta fica aberta.
  await fillTicketsWindow(companyId, tickets);

  return {
    tickets,
    count: null
  };
};

export default ListTicketsService;
