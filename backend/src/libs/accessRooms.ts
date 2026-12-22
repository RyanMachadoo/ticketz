import { Socket } from "socket.io";
import { Access, can, seesAll } from "../services/AccessServices/AccessService";

/**
 * Salas do tempo real por alcance (22/12/2026). Contatos, negócios e campanhas
 * eram enviados para todos os usuários da empresa; agora só para quem pode
 * vê-los. O prefixo "acc:" permite refazer as salas quando o perfil muda.
 */
const PREFIX = "acc:";
export const room = {
  contacts: (companyId: number) => `${PREFIX}contacts:${companyId}`,
  deals: (companyId: number) => `${PREFIX}deals:${companyId}`,
  campaigns: (companyId: number) => `${PREFIX}campaigns:${companyId}`,
  reports: (companyId: number) => `${PREFIX}reports:${companyId}`,
  connections: (companyId: number) => `company-${companyId}-admin`,
  pipeline: (id: number) => `${PREFIX}pipeline:${id}`,
  owner: (userId: number) => `${PREFIX}owner:${userId}`
};

/**
 * Sala de quem acompanha uma conversa além da fila: o responsável (e o gerente
 * dele, se ela não tem fila) ou, sem responsável, quem atende a fila.
 */
export const ticketRoom = (t: {
  userId?: number | null;
  queueId?: number | null;
}): string => {
  if (!t.userId) return `queue-${t.queueId}-unassigned`;
  return t.queueId ? `user-${t.userId}` : room.owner(t.userId);
};

const roomsFor = (a: Access): string[] => {
  const rooms = [room.owner(a.userId)];
  if (seesAll(a)) rooms.push(room.contacts(a.companyId), room.deals(a.companyId));
  else if (a.scope === "sector") {
    rooms.push(...a.teamIds.map(room.owner), ...a.pipelineIds.map(room.pipeline));
  }
  if (can(a, "campaigns.manage")) rooms.push(room.campaigns(a.companyId));
  if (can(a, "reports.view")) rooms.push(room.reports(a.companyId));
  if (can(a, "connections.manage")) rooms.push(room.connections(a.companyId));
  return Array.from(new Set(rooms));
};

/** Põe a conexão do usuário nas salas que combinam com o acesso dele. */
export const syncAccessRooms = (
  socket: Pick<Socket, "rooms" | "join" | "leave">,
  a: Access
): void => {
  const next = roomsFor(a);
  Array.from(socket.rooms)
    .filter(
      r =>
        (r.startsWith(PREFIX) || r === room.connections(a.companyId)) &&
        !next.includes(r)
    )
    .forEach(r => socket.leave(r));
  socket.join(next);
};
