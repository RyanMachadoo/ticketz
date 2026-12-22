import { Op } from "sequelize";
import {
  Access,
  asWhere,
  contactListSql
} from "../AccessServices/AccessService";
import ContactList from "../../models/ContactList";
import Company from "../../models/Company";

type Params = {
  companyId: string | number;
  access?: Access;
};

const FindService = async ({
  companyId,
  access
}: Params): Promise<ContactList[]> => {
  const notes: ContactList[] = await ContactList.findAll({
    where: {
      companyId,
      [Op.and]: asWhere(access ? contactListSql(access) : null)
    },
    include: [{ model: Company, as: "company", attributes: ["id", "name"] }],
    order: [["name", "ASC"]]
  });

  return notes;
};

export default FindService;
