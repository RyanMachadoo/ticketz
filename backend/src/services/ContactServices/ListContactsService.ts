import { Sequelize, Op } from "sequelize";
import Contact from "../../models/Contact";
import {
  Access,
  asWhere,
  contactSql
} from "../AccessServices/AccessService";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  companyId: number;
  access?: Access;
}

interface Response {
  contacts: Contact[];
  count: number;
  hasMore: boolean;
}

const ListContactsService = async ({
  searchParam = "",
  pageNumber = "1",
  companyId,
  access
}: Request): Promise<Response> => {
  const normalizedSearchParam = searchParam.toLowerCase().trim();
  const whereCondition = {
    [Op.or]: [
      {
        name: Sequelize.where(
          Sequelize.fn(
            "LOWER",
            Sequelize.fn("UNACCENT", Sequelize.col("Contact.name"))
          ),
          {
            [Op.like]: Sequelize.literal(
              // escapado: o texto vem da tela
              `'%' || UNACCENT(${Contact.sequelize.escape(normalizedSearchParam)}) || '%'`
            )
          }
        )
      },
      { number: { [Op.like]: `%${normalizedSearchParam}%` } }
    ],
    companyId: {
      [Op.eq]: companyId
    },
    [Op.and]: asWhere(access ? contactSql(access) : null)
  };
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: contacts } = await Contact.findAndCountAll({
    where: whereCondition,
    include: ["tags"],
    limit,
    offset,
    order: [[Sequelize.col("Contact.name"), "ASC"]]
  });

  const hasMore = count > offset + contacts.length;

  return {
    contacts,
    count,
    hasMore
  };
};

export default ListContactsService;
