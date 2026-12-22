import { getIO } from "../libs/socket";
import { room, ticketRoom } from "../libs/accessRooms";

/**
 * Avisos em tempo real só para quem enxerga o registro (22/12/2026).
 * Tempo real é best-effort: nunca derruba a operação.
 */

interface ContactLike {
  id: number;
  companyId?: number;
  walletUserId?: number | null;
  createdBy?: number | null;
}
interface TicketLike {
  userId?: number | null;
  queueId?: number | null;
}

export function emitContact(
  companyId: number,
  payload: any,
  contact?: ContactLike | null,
  ticket?: TicketLike | null,
  moreChannels: string[] = []
): void {
  try {
    const rooms = [room.contacts(companyId), ...moreChannels];
    [contact?.walletUserId, contact?.createdBy].forEach(
      id => id && rooms.push(room.owner(id))
    );
    if (ticket) {
      rooms.push(ticketRoom(ticket), `queue-${ticket.queueId}-notification`);
    }
    getIO().to(rooms).emit(`company-${companyId}-contact`, payload);
  } catch (e) {
    // sem tempo real
  }
}

interface DealLike {
  id: number;
  pipelineId: number;
  userId?: number | null;
  contact?: any;
}

/** `previousOwner`: quem deixou de ser o responsável tira o cartão da tela. */
export function emitDealEvent(
  companyId: number,
  action: "create" | "update" | "delete",
  deal: DealLike,
  previousOwner?: number | null
): void {
  try {
    const io = getIO();
    const owner = deal.userId || deal.contact?.walletUserId;
    const rooms = [room.deals(companyId), room.pipeline(deal.pipelineId)];
    if (owner) rooms.push(`user-${owner}`);
    if (previousOwner && previousOwner !== deal.userId) {
      io.to(`user-${previousOwner}`).emit("crmDeal", {
        action: "delete",
        deal: { id: deal.id, pipelineId: deal.pipelineId }
      });
    }
    io.to(rooms).emit("crmDeal", { action, deal });
  } catch (e) {
    // sem tempo real
  }
}
