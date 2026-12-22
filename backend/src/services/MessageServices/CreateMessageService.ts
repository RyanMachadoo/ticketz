import { checkCompanyCompliant } from "../../helpers/CheckCompanyCompliant";
import { getIO } from "../../libs/socket";
import { ticketRoom } from "../../libs/accessRooms";
import { emitContact } from "../../helpers/emitScoped";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import OldMessage from "../../models/OldMessage";
import Ticket from "../../models/Ticket";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import { dispatchWebhookEvent } from "../WebhookServices/DispatchWebhook";
import { maybeEnqueueAgent } from "../../queues/AgentQueue";

interface MessageData {
  id: string;
  ticketId: number;
  body: string;
  contactId?: number;
  fromMe?: boolean;
  read?: boolean;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  ack?: number;
  queueId?: number;
  channel?: string;
  quotedMsgId?: string;
}
interface Request {
  messageData: MessageData;
  companyId: number;
  skipWebsocket?: boolean;
}

export const websocketCreateMessage = (message: Message) => {
  const io = getIO();
  const { ticket } = message;
  io.to(message.ticketId.toString())
    // Quem vê só o que é dele: o responsável, ou a fila quando não tem dono
    .to(ticketRoom(ticket))
    .to(`company-${message.companyId}-${message.ticket.status}`)
    .to(`company-${message.companyId}-notification`)
    .to(`queue-${message.ticket.queueId}-${message.ticket.status}`)
    .to(`queue-${message.ticket.queueId}-notification`)
    .emit(`company-${message.companyId}-appMessage`, {
      action: "create",
      message,
      ticket: message.ticket,
      contact: message.ticket.contact
    });
};

const CreateMessageService = async ({
  messageData,
  companyId,
  skipWebsocket
}: Request): Promise<Message> => {
  await Message.upsert({ ...messageData, companyId });

  const message = await Message.findOne({
    where: {
      id: messageData.id,
      ticketId: messageData.ticketId
    },
    include: [
      "contact",
      {
        model: Ticket,
        as: "ticket",
        include: [
          {
            model: Contact,
            as: "contact",
            include: ["tags", "extraInfo"]
          },
          "queue",
          "tags",
          "user",
          {
            model: Whatsapp,
            as: "whatsapp",
            attributes: ["name", "id", "channel"]
          }
        ]
      },
      {
        model: Message,
        as: "quotedMsg",
        include: ["contact"],
        where: {
          companyId
        },
        required: false
      },
      {
        model: OldMessage,
        as: "oldMessages",
        where: {
          ticketId: messageData.ticketId
        },
        required: false
      }
    ]
  });

  await message.ticket.contact.update({ presence: "available" });
  await message.ticket.contact.reload();

  if (message.ticket.queueId !== null && message.queueId === null) {
    await message.update({ queueId: message.ticket.queueId });
  }

  if (!message) {
    throw new Error("ERR_CREATING_MESSAGE");
  }

  if (!(await checkCompanyCompliant(companyId))) {
    return message;
  }

  if (!skipWebsocket) {
    websocketCreateMessage(message);
  }

  emitContact(
    companyId,
    { action: "update", contact: message.ticket.contact },
    message.ticket.contact,
    message.ticket
  );
  logger.debug(
    {
      company: companyId,
      ticket: message.ticketId,
      queue: message.ticket.queueId,
      status: message.ticket.status
    },
    "sending appMessage event"
  );

  // Integrações (webhook de saída): notifica sistemas externos (ex.: n8n).
  // Fire-and-forget: nunca bloqueia nem quebra o fluxo de mensagens.
  dispatchWebhookEvent(
    companyId,
    message.fromMe ? "message.sent" : "message.received",
    message
  );

  // Fluxos (CRM fase 2) primeiro: se a mensagem responder uma pergunta de um
  // fluxo (ex.: nota do PSI) ou iniciar um fluxo por mensagem, o fluxo cuida
  // dela e a IA NÃO responde essa mensagem. Senão, segue para a IA como antes.
  // Fire-and-forget; nunca quebra o fluxo de mensagens.
  if (!message.fromMe) {
    // Import tardio: o motor de fluxos também usa este serviço.
    // eslint-disable-next-line global-require
    const { handleInboundMessage } = require("../FlowServices/FlowEngine");
    // Fase 5: "SAIR" depois de um conteúdo recorrente = opt-out da categoria
    // (consome a mensagem: nem fluxo nem IA respondem).
    // eslint-disable-next-line global-require
    const { handleInboundOptOut } = require("../ContentServices/OptOutService");
    // Agendamentos (18/12/2026): Confirmar / Cancelar em resposta ao lembrete.
    // eslint-disable-next-line global-require
    const { handleAppointmentReply } = require("../AppointmentServices/AppointmentService");
    // Campanhas (18/12/2026): etiqueta e fila da campanha que o cliente respondeu.
    // eslint-disable-next-line global-require
    const { applyCampaignReply } = require("../CampaignService/CampaignReplyRouting");
    applyCampaignReply(message)
      .catch(() => null)
      .then(() => handleAppointmentReply(message))
      .catch(() => false)
      .then((handled: boolean) => (handled ? true : handleInboundOptOut(message)))
      .catch(() => false)
      .then((optedOut: boolean) => (optedOut ? true : handleInboundMessage(message)))
      .then((consumed: boolean) => {
        if (!consumed) maybeEnqueueAgent(message);
      })
      .catch(() => maybeEnqueueAgent(message));
  } else {
    maybeEnqueueAgent(message);
  }

  return message;
};

export default CreateMessageService;
