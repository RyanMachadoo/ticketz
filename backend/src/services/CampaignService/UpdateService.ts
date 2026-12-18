import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import ContactList from "../../models/ContactList";
import Whatsapp from "../../models/Whatsapp";
import validateOfficialTemplate from "./validateOfficialTemplate";
import { sanitizeRouting } from "./CampaignReplyRouting";
import { sanitizeTemplateCards } from "./CampaignCarousel";

interface Data {
  id: number;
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

const UpdateService = async (data: Data): Promise<Campaign> => {
  const { id } = data;

  const record = await Campaign.findByPk(id);

  if (!record) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }

  if (["INATIVA", "PROGRAMADA", "CANCELADA"].indexOf(data.status) === -1) {
    throw new AppError(
      "Só é permitido alterar campanha Inativa e Programada",
      400
    );
  }

  if (data.scheduledAt != null && data.status === "INATIVA") {
    data.status = "PROGRAMADA";
  }

  // Conexão oficial (EvoHub) só dispara com template aprovado da Meta.
  await validateOfficialTemplate(
    data.whatsappId ?? record.whatsappId,
    data.templateName ?? record.templateName
  );

  if ("sellerButtons" in data) {
    data.sellerButtons = sanitizeSellerButtons(data.sellerButtons);
  }

  // Etiqueta e fila da resposta (18/12/2026)
  Object.assign(data, await sanitizeRouting(record.companyId, data));

  // Carrossel: mantém a mídia já enviada de cada cartão (18/12/2026).
  if ("templateCards" in data) {
    data.templateCards = sanitizeTemplateCards(
      data.templateCards,
      record.templateCards
    );
  }

  await record.update(data);

  await record.reload({
    include: [
      { model: ContactList },
      { model: Whatsapp, attributes: ["id", "name"] }
    ]
  });

  return record;
};

export default UpdateService;
