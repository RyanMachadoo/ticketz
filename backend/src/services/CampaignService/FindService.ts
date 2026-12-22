import { Op } from "sequelize";
import {
  Access,
  asWhere,
  campaignSql
} from "../AccessServices/AccessService";
import Campaign from "../../models/Campaign";
import Company from "../../models/Company";

type Params = {
  companyId: string | number;
  access?: Access;
};

const FindService = async ({
  companyId,
  access
}: Params): Promise<Campaign[]> => {
  const notes: Campaign[] = await Campaign.findAll({
    where: {
      companyId,
      [Op.and]: asWhere(access ? campaignSql(access) : null)
    },
    include: [{ model: Company, as: "company", attributes: ["id", "name"] }],
    order: [["name", "ASC"]]
  });

  return notes;
};

export default FindService;
