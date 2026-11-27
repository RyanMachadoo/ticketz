import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import TicketTraking from "../../models/TicketTraking";
import Queue from "../../models/Queue";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import CrmDealEvent from "../../models/CrmDealEvent";
import CrmDeal from "../../models/CrmDeal";
import CrmPipeline from "../../models/CrmPipeline";
import CampaignShipping from "../../models/CampaignShipping";
import Campaign from "../../models/Campaign";
import AutomationEnrollment from "../../models/AutomationEnrollment";
import AutomationJourney from "../../models/AutomationJourney";
import AutomationResponse from "../../models/AutomationResponse";
import AutomationStep from "../../models/AutomationStep";
import ExternalRecord from "../../models/ExternalRecord";
import IntegrationSource from "../../models/IntegrationSource";
import normalizePhone from "../../helpers/NormalizePhone";
import { logger } from "../../utils/logger";

/**
 * Item da linha do tempo do cliente (todos os setores).
 * kind: ticket_opened | ticket_closed | deal_* | campaign | journey | survey
 */
export interface TimelineItem {
  kind: string;
  at: Date;
  title: string;
  detail?: string | null;
  color?: string | null;
  ref?: Record<string, any>;
}

const MAX_ITEMS = 300;

/** Variações do número do contato (com/sem 55 e com/sem o 9º dígito). */
function numberVariants(raw: string): string[] {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return [];
  const withDdi = digits.startsWith("55") ? digits : `55${digits}`;
  const set = new Set<string>([digits, withDdi]);
  try {
    const n = normalizePhone(withDdi);
    set.add(n.phone);
    set.add(n.wphone);
  } catch (e) {
    // número fora do padrão BR: fica com as variações acima
  }
  return Array.from(set).filter(Boolean);
}

const fmtStage = (data: any): string =>
  [data?.fromStageName, data?.toStageName].filter(Boolean).join(" → ");

async function ticketItems(
  companyId: number,
  contactId: number
): Promise<TimelineItem[]> {
  const tickets = await Ticket.findAll({
    where: { companyId, contactId },
    attributes: [
      "id",
      "uuid",
      "status",
      "createdAt",
      "updatedAt",
      "whatsappId"
    ],
    include: [
      { model: Queue, attributes: ["id", "name", "color"] },
      { model: User, attributes: ["id", "name"] },
      { model: Whatsapp, attributes: ["id", "name"] },
      {
        model: TicketTraking,
        attributes: ["id", "finishedAt", "userId"],
        required: false
      }
    ],
    order: [["createdAt", "DESC"]],
    limit: 100
  });

  const items: TimelineItem[] = [];
  tickets.forEach(t => {
    const where = [t.whatsapp?.name, t.queue?.name].filter(Boolean).join(" · ");
    items.push({
      kind: "ticket_opened",
      at: t.createdAt,
      title: `Atendimento #${t.id} iniciado`,
      detail: where || null,
      color: t.queue?.color || null,
      ref: { ticketId: t.id, uuid: t.uuid }
    });
    // (no model o HasMany está tipado como objeto; na prática é uma lista)
    const trakings: TicketTraking[] = ((t as any).ticketTrakings ||
      []) as TicketTraking[];
    trakings
      .filter(tr => tr.finishedAt)
      .forEach(tr => {
        items.push({
          kind: "ticket_closed",
          at: tr.finishedAt,
          title: `Atendimento #${t.id} finalizado`,
          detail: t.user?.name ? `por ${t.user.name}` : null,
          ref: { ticketId: t.id, uuid: t.uuid }
        });
      });
  });
  return items;
}

const DEAL_EVENT_TITLES: Record<string, string> = {
  created: "Negócio criado",
  stage_changed: "Negócio mudou de etapa",
  won: "Negócio ganho",
  lost: "Negócio perdido",
  reopened: "Negócio reaberto",
  updated: "Negócio atualizado",
  assigned: "Responsável alterado",
  note: "Anotação no negócio"
};

async function dealItems(
  companyId: number,
  contactId: number
): Promise<TimelineItem[]> {
  const events = await CrmDealEvent.findAll({
    where: { companyId, contactId },
    include: [
      { model: User, attributes: ["id", "name"] },
      {
        model: CrmDeal,
        attributes: ["id", "title", "pipelineId"],
        include: [{ model: CrmPipeline, attributes: ["id", "name", "color"] }]
      }
    ],
    order: [["createdAt", "DESC"]],
    limit: 200
  });

  return events.map(ev => {
    const data = ev.data || {};
    let detail: string | null = null;
    if (ev.type === "stage_changed") detail = fmtStage(data);
    else if (ev.type === "lost")
      detail = data.reason ? `Motivo: ${data.reason}` : null;
    else if (ev.type === "note") detail = data.text || null;
    else if (ev.type === "created")
      detail = data.stageName ? `Etapa: ${data.stageName}` : null;
    else if (ev.type === "assigned")
      detail = data.userName ? `Para: ${data.userName}` : "Sem responsável";
    else if (ev.type === "updated")
      detail = (data.fields || []).join(", ") || null;

    const by = ev.user?.name ? ` · ${ev.user.name}` : "";
    const pipeline = ev.deal?.pipeline?.name;
    return {
      kind: `deal_${ev.type}`,
      at: ev.createdAt,
      title:
        `${DEAL_EVENT_TITLES[ev.type] || ev.type}: ${ev.deal?.title || ""}`.trim(),
      detail: [pipeline, detail].filter(Boolean).join(" · ") + by || null,
      color: ev.deal?.pipeline?.color || null,
      ref: { dealId: ev.dealId, pipelineId: ev.deal?.pipelineId }
    };
  });
}

async function campaignItems(
  companyId: number,
  numbers: string[]
): Promise<TimelineItem[]> {
  if (!numbers.length) return [];
  const shippings = await CampaignShipping.findAll({
    where: { number: { [Op.in]: numbers } },
    include: [
      {
        model: Campaign,
        attributes: ["id", "name", "companyId"],
        where: { companyId },
        required: true
      }
    ],
    order: [["createdAt", "DESC"]],
    limit: 100
  });
  const statusLabel: Record<string, string> = {
    sent: "enviada",
    delivered: "entregue",
    read: "lida",
    failed: "falhou"
  };
  return shippings
    .filter(s => s.deliveredAt || s.ackStatus)
    .map(s => ({
      kind: "campaign",
      at: s.deliveredAt || s.createdAt,
      title: `Campanha: ${s.campaign?.name || `#${s.campaignId}`}`,
      detail: s.ackStatus
        ? `Mensagem ${statusLabel[s.ackStatus] || s.ackStatus}${
            s.failReason ? ` (${s.failReason})` : ""
          }`
        : null,
      ref: { campaignId: s.campaignId }
    }));
}

async function journeyItems(
  companyId: number,
  numbers: string[]
): Promise<TimelineItem[]> {
  if (!numbers.length) return [];
  const enrollments = await AutomationEnrollment.findAll({
    where: { companyId, contactNumber: { [Op.in]: numbers } },
    include: [{ model: AutomationJourney, attributes: ["id", "name"] }],
    order: [["createdAt", "DESC"]],
    limit: 50
  });
  const items: TimelineItem[] = enrollments.map(en => ({
    kind: "journey",
    at: en.createdAt,
    title: `Entrou na jornada: ${en.journey?.name || `#${en.journeyId}`}`,
    detail: en.externalRef ? `Ref. ${en.externalRef}` : null,
    ref: { enrollmentId: en.id }
  }));

  if (enrollments.length) {
    const responses = await AutomationResponse.findAll({
      where: {
        companyId,
        enrollmentId: { [Op.in]: enrollments.map(e => e.id) }
      },
      order: [["respondedAt", "DESC"]]
    });
    const stepIds = Array.from(new Set(responses.map(r => r.stepId)));
    const steps = stepIds.length
      ? await AutomationStep.findAll({
          where: { id: { [Op.in]: stepIds } },
          attributes: ["id", "name"]
        })
      : [];
    responses.forEach(r => {
      const step = steps.find(s => s.id === r.stepId);
      items.push({
        kind: "survey",
        at: r.respondedAt || r.createdAt,
        title: `Resposta de pesquisa${step ? `: ${step.name}` : ""}`,
        detail: [r.buttonText, r.band ? `(nota ${r.band})` : null]
          .filter(Boolean)
          .join(" "),
        color: r.band === "5" ? "#2E7D32" : r.band ? "#C62828" : null,
        ref: { enrollmentId: r.enrollmentId }
      });
    });
  }
  return items;
}

/** Junta tudo o que aconteceu com o cliente, do mais recente para o mais antigo. */
/** Registros dos sistemas (fase 4): O.S, vendas, cotas, locações... */
async function recordItems(companyId: number, contactId: number): Promise<TimelineItem[]> {
  const rows = await ExternalRecord.findAll({
    where: { companyId, contactId, occurredAt: { [Op.ne]: null } },
    include: [{ model: IntegrationSource, attributes: ["key", "name"] }],
    order: [["occurredAt", "DESC"]],
    limit: 100
  });
  return rows.map(r => ({
    kind: "record",
    at: r.occurredAt,
    title: r.title,
    detail: [r.source?.name, r.status, r.subtitle].filter(Boolean).join(" · ") || null,
    color: "#5E35B1",
    ref: { recordId: r.id, recordKind: r.kind, source: r.source?.key || null }
  }));
}

export async function getContactTimeline(
  companyId: number,
  contactId: number
): Promise<{ contact: any; items: TimelineItem[] }> {
  const contact = await Contact.findOne({
    where: { id: contactId, companyId },
    attributes: ["id", "name", "number", "email", "profilePicUrl"]
  });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);

  const numbers = numberVariants(contact.number);
  const safe = async (label: string, fn: () => Promise<TimelineItem[]>) => {
    try {
      return await fn();
    } catch (err: any) {
      logger.warn(
        `[CRM] linha do tempo: falha ao ler ${label} (contato ${contactId}): ${err?.message}`
      );
      return [];
    }
  };

  const groups = await Promise.all([
    safe("atendimentos", () => ticketItems(companyId, contactId)),
    safe("negócios", () => dealItems(companyId, contactId)),
    safe("campanhas", () => campaignItems(companyId, numbers)),
    safe("jornadas", () => journeyItems(companyId, numbers)),
    safe("sistemas", () => recordItems(companyId, contactId))
  ]);

  const items = groups
    .flat()
    .filter(i => i.at)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, MAX_ITEMS);

  return { contact: contact.toJSON(), items };
}
