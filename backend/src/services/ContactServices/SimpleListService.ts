import Contact from "../../models/Contact";
import {
  Access,
  asWhere,
  contactSql
} from "../AccessServices/AccessService";
import AppError from "../../errors/AppError";
import { FindOptions, Op } from "sequelize";

export interface SearchContactParams {
  companyId: string | number;
  name?: string;
  access?: Access;
}

const SimpleListService = async ({
  name,
  companyId,
  access
}: SearchContactParams): Promise<Contact[]> => {
  let options: FindOptions = {
    order: [["name", "ASC"]]
  };

  if (name) {
    options.where = {
      name: {
        [Op.like]: `%${name}%`
      }
    };
  }

  options.where = {
    ...options.where,
    companyId,
    [Op.and]: asWhere(access ? contactSql(access) : null)
  };

  const contacts = await Contact.findAll(options);

  if (!contacts) {
    throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  }

  return contacts;
};

export default SimpleListService;
