import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import ContactList from "../../models/ContactList";
import Whatsapp from "../../models/Whatsapp";
import validateOfficialTemplate from "./validateOfficialTemplate";
import { sanitizeRouting } from "./CampaignReplyRouting";
import { sanitizeTemplateCards } from "./CampaignCarousel";

interface Data {
  name: string;
  status: string;
  confirmation: boolean;
  scheduledAt: Date;
  companyId: number;
  contactListId: number;
  message1?: string;
  message2?: string;
  message3?: string;
  message4?: string;
  message5?: string;
  confirmationMessage1?: string;
  confirmationMessage2?: string;
  confirmationMessage3?: string;
  confirmationMessage4?: string;
  confirmationMessage5?: string;
  whatsappId?: number;
  templateName?: string;
  templateLanguage?: string;
  templateParams?: string[];
  sellerButtons?: string[] | null;
  templateCards?: any;
  tagId?: number | null;
  queueId?: number | null;
}

/** Normaliza a lista de botões do rodízio: array de textos ou null. */
const sanitizeSellerButtons = (v: any): string[] | null => {
  if (!Array.isArray(v)) return null;
  return v.map(x => String(x || "").trim()).filter(Boolean);
};

const CreateService = async (data: Data): Promise<Campaign> => {
  const { name } = data;

  const ticketnoteSchema = Yup.object().shape({
    name: Yup.string()
      .min(3, "ERR_CAMPAIGN_INVALID_NAME")
      .required("ERR_CAMPAIGN_REQUIRED")
  });

  try {
    await ticketnoteSchema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  // Conexão oficial (EvoHub) só dispara com template aprovado da Meta.
  await validateOfficialTemplate(data.whatsappId, data.templateName);

  if (data.scheduledAt != null) {
    data.status = "PROGRAMADA";
  }

  data.sellerButtons = sanitizeSellerButtons(data.sellerButtons);
  // Etiqueta e fila da resposta (18/12/2026)
  Object.assign(data, await sanitizeRouting(data.companyId, data));

  // Carrossel: a mídia dos cartões só entra pelo upload (18/12/2026).
  data.templateCards = sanitizeTemplateCards(data.templateCards);

  const record = await Campaign.create(data);

  await record.reload({
    include: [
      { model: ContactList },
      { model: Whatsapp, attributes: ["id", "name"] }
    ]
  });

  return record;
};

export default CreateService;
