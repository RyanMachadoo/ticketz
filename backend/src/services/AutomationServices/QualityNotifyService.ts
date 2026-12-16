import Whatsapp from "../../models/Whatsapp";
import AutomationEnrollment from "../../models/AutomationEnrollment";
import AutomationStep from "../../models/AutomationStep";
import AutomationJourney from "../../models/AutomationJourney";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import { logger } from "../../utils/logger";
import { prettyPhone, sendTeamNotice } from "../TeamNotifyServices/TeamNotifyService";

const onlyDigits = (s: string): string => String(s || "").replace(/\D/g, "");

/** Resolve a conexão OFICIAL da jornada (ou a 1ª oficial da empresa). */
async function resolveOfficialConnection(
  companyId: number,
  journeyId: number
): Promise<Whatsapp | null> {
  try {
    const journey = await AutomationJourney.findByPk(journeyId);
    if (journey?.whatsappId) {
      const w = await Whatsapp.findByPk(journey.whatsappId);
      if (w) return w;
    }
  } catch (e) {
    // best-effort
  }
  return Whatsapp.findOne({ where: { companyId, channel: "whatsapp_oficial" } });
}

/**
 * Avisa o responsável de QUALIDADE (número fixo, via conexão Baileys) quando um
 * cliente dá nota baixa (banda 1-4) numa pesquisa de automação.
 *
 * Roteamento (fonte preferida = a CONEXÃO; settings como fallback):
 *   conexão oficial.qualityNumber     -> número do responsável
 *   conexão oficial.notifyWhatsappId  -> conexão (Baileys) que envia o aviso
 *   fallback: settings automationQualityNumber / automationQualityWhatsappId
 * Best-effort: nunca lança.
 */
export async function notifyQuality(params: {
  companyId: number;
  enrollment: AutomationEnrollment;
  step: AutomationStep;
  band: string;
  buttonText: string;
}): Promise<boolean> {
  const { companyId, enrollment, step, band, buttonText } = params;
  try {
    const official = await resolveOfficialConnection(
      companyId,
      enrollment.journeyId
    );

    // Número do responsável: conexão primeiro, settings como fallback.
    let number = onlyDigits(official?.qualityNumber || "");
    if (!number) {
      const numberRaw = await GetCompanySetting(
        companyId,
        "automationQualityNumber",
        ""
      );
      number = onlyDigits(numberRaw);
    }
    if (!number) {
      logger.warn(
        `[Automação][qualidade] número de qualidade não configurado (nem na conexão, nem em settings) — aviso não enviado (enrollment=${enrollment.id}).`
      );
      return false;
    }

    // 16/12/2026: aviso pelo número oficial (template aviso_qualidade); a
    // conexão QR Code estava sendo banida.
    const notice = await sendTeamNotice(companyId, "quality", number, [
      enrollment.contactName || "-",
      prettyPhone(enrollment.contactNumber),
      `${step.name}: ${buttonText}`,
      enrollment.externalRef || "-"
    ], { whatsappId: official?.id || null });
    if (!notice.ok) {
      logger.warn(`[Automação][qualidade] aviso não enviado (enrollment=${enrollment.id}): ${notice.error}`);
      return false;
    }
    logger.info(
      `[Automação][qualidade] aviso enviado ao responsável (${number}) pelo número oficial (enrollment=${enrollment.id}).`
    );
    return true;
  } catch (err: any) {
    logger.error(
      `[Automação][qualidade] falha ao avisar qualidade (enrollment=${params.enrollment?.id}): ${err?.message}`
    );
    return false;
  }
}

export default notifyQuality;
