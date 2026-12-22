/*

   DO NOT REMOVE / NÃO REMOVER

   VERSÃO EM PORTUGUÊS MAIS ABAIXO

   
   BASIC LICENSE INFORMATION:

   Author: Claudemir Todo Bom
   Email: claudemir@todobom.com
   
   Licensed under the AGPLv3 as stated on LICENSE.md file
   
   Any work that uses code from this file is obligated to 
   give access to its source code to all of its users (not only
   the system's owner running it)
   
   EXCLUSIVE LICENSE to use on closed source derived work can be
   purchased from the author and put at the root of the source
   code tree as proof-of-purchase.



   INFORMAÇÕES BÁSICAS DE LICENÇA

   Autor: Claudemir Todo Bom
   Email: claudemir@todobom.com

   Licenciado sob a licença AGPLv3 conforme arquivo LICENSE.md
    
   Qualquer sistema que inclua este código deve ter o seu código
   fonte fornecido a todos os usuários do sistema (não apenas ao
   proprietário da infraestrutura que o executa)
   
   LICENÇA EXCLUSIVA para uso em produto derivado em código fechado
   pode ser adquirida com o autor e colocada na raiz do projeto
   como prova de compra. 
   
 */

import { Server as SocketIO } from "socket.io";
import { instrument } from "@socket.io/admin-ui";
import { Server } from "http";
import { verify } from "jsonwebtoken";
import { room, syncAccessRooms } from "./accessRooms";
import {
  can,
  canSeeTicket,
  getAccess,
  seesAll
} from "../services/AccessServices/AccessService";
import AppError from "../errors/AppError";
import { logger, setSocketIo, socketSendBuffer } from "../utils/logger";
import User from "../models/User";
import Queue from "../models/Queue";
import Ticket from "../models/Ticket";
import authConfig from "../config/auth";
import { CounterManager } from "./counter";
import UserSocketSession from "../models/UserSocketSession";
import { GetCompanySetting } from "../helpers/CheckSettings";
import { DecoupledDriverServices } from "../services/DecoupledDriverServices/DecoupledDriverServices";
import { corsOrigin } from "../helpers/corsOrigin";

const decoupledDriverServices = DecoupledDriverServices.getInstance();

let io: SocketIO;

const joinTicketChannel = async (
  socket,
  ticketId: string,
  user: User,
  counters: CounterManager
) => {
  const c = counters.incrementCounter(`ticket-${ticketId}`);
  if (c === 1) {
    socket.join(ticketId);
  }
  logger.debug(`joinChatbox[${c}]: Channel: ${ticketId} by user ${user.id}`);
};

const notifyOnlineChange = (companyId: number, userId: number, online) => {
  io.to("super")
    .to(room.reports(companyId))
    .emit("userOnlineChange", { userId, online });
};

export const initIO = (httpServer: Server): SocketIO => {
  io = new SocketIO(httpServer, {
    cors: {
      origin: corsOrigin
    }
  });

  setSocketIo(io);

  if (process.env.SOCKET_ADMIN && JSON.parse(process.env.SOCKET_ADMIN)) {
    User.findByPk(1).then(adminUser => {
      instrument(io, {
        auth: {
          type: "basic",
          username: adminUser.email,
          password: adminUser.passwordHash
        },
        mode: "development"
      });
    });
  }

  UserSocketSession.update({ active: false }, { where: { active: true } }).then(
    _ => {
      logger.debug("Clossing all socket sessions");
    }
  );

  io.on("connection", async socket => {
    logger.info("Client Connected");
    const { token } = socket.handshake.query;
    let tokenData = null;
    try {
      tokenData = verify(token as string, authConfig.secret);
      logger.debug(tokenData, "io-onConnection: tokenData");
    } catch (error) {
      logger.debug(`Error decoding token: ${error?.message}`);
      socket.disconnect();
      return io;
    }
    const counters = new CounterManager();

    let user: User = null;
    const userId = tokenData.id;

    if (userId && userId !== "undefined" && userId !== "null") {
      user = await User.findByPk(userId, { include: [Queue] });
      if (user) {
        await user.save();
      } else {
        logger.info(`onConnect: User ${userId} not found`);
        socket.disconnect();
        return io;
      }
    } else {
      logger.info("onConnect: Missing userId");
      socket.disconnect();
      return io;
    }

    UserSocketSession.create({
      id: socket.id,
      userId,
      active: true
    }).then(_ => {
      logger.debug(`started session ${socket.id} for user ${userId}`);
      notifyOnlineChange(user.companyId, user.id, true);
    });

    socket.on("disconnect", async () => {
      UserSocketSession.update(
        { active: false },
        { where: { id: socket.id } }
      ).then(async () => {
        logger.debug(`finished session ${socket.id} for user ${userId}`);
        const activeSessionsCount = await UserSocketSession.count({
          where: { userId, active: true }
        });
        notifyOnlineChange(user.companyId, user.id, activeSessionsCount > 0);
      });
    });

    socket.join(`company-${user.companyId}-mainchannel`);
    socket.join(`user-${user.id}`);

    if (user.super) {
      socket.join("super");
    }

    const access = await getAccess(user.id);
    syncAccessRooms(socket, access);

    const canAccessBackendlog = user.super || tokenData?.impersonated === true;

    socket.on("joinBackendlog", () => {
      if (canAccessBackendlog) {
        socket.join("backendlog");
        io.to("backendlog").emit("backendlog", {
          timestamp: Date.now(),
          level: 30,
          logs: [
            { currentLevel: logger.level },
            "started transmission of backend logs"
          ]
        });
        socketSendBuffer();
      } else {
        logger.info(`User ${user.id} tried to join superlog channel.`);
      }
    });

    socket.on("leaveBackendlog", () => {
      if (canAccessBackendlog) {
        io.to("backendlog").emit("backendlog", {
          timestamp: Date.now(),
          level: 30,
          logs: ["finished transmission of backend logs"]
        });
        socket.leave("backendlog");
      } else {
        logger.info(`User ${user.id} tried to leave superlog channel.`);
      }
    });

    socket.on("setLoglevel", (level: string) => {
      if (canAccessBackendlog) {
        if (logger.level === level) return;

        logger.level = level;
        io.to("backendlog").emit("backendlog", {
          timestamp: Date.now(),
          level: 30,
          logs: [`Log level changed to ${level}`]
        });
      } else {
        logger.info(`User ${user.id} tried to set log level.`);
      }
    });

    socket.on("joinChatBox", async (ticketId: string) => {
      if (!ticketId || ticketId === "undefined") {
        return;
      }
      Ticket.findByPk(ticketId).then(
        async ticket => {
          if (
            ticket &&
            ticket.companyId === user.companyId &&
            (await canSeeTicket(await getAccess(user.id), ticket.id))
          ) {
            joinTicketChannel(socket, ticketId, user, counters);
          } else if (
            ticket?.isGroup &&
            ticket.companyId === user.companyId &&
            (await GetCompanySetting(
              user.companyId,
              "groupsTab",
              "disabled"
            )) === "enabled"
          ) {
            let queueFound = false;
            user.queues.forEach(queue => {
              if (queue.id === ticket.queueId) {
                queueFound = true;
              }
            });
            if (queueFound) {
              joinTicketChannel(socket, ticketId, user, counters);
            } else {
              logger.info(
                `Invalid attempt to join channel of ticket ${ticketId} by user ${user.id}`
              );
            }
          } else {
            logger.info(
              `Invalid attempt to join channel of ticket ${ticketId} by user ${user.id}`
            );
          }
        },
        error => {
          logger.error(error, `Error fetching ticket ${ticketId}`);
        }
      );
    });

    socket.on("leaveChatBox", async (ticketId: string) => {
      if (!ticketId || ticketId === "undefined") {
        return;
      }

      // o último que sair apaga a luz
      const c = counters.decrementCounter(`ticket-${ticketId}`);
      if (c === 0) {
        socket.leave(ticketId);
      }

      logger.debug(
        `leaveChatbox[${c}]: Channel: ${ticketId} by user ${user.id}`
      );
    });

    // Avisos e listas ao vivo, conforme o alcance do perfil (22/12/2026):
    //  - empresa toda: as salas da empresa;
    //  - setor: as filas do setor (e as dele), em qualquer situação;
    //  - só o dele: das filas dele, só o que está sem dono. O que é dele chega
    //    pela sala do próprio usuário.
    const liveRooms = async (kind: string): Promise<string[]> => {
      const a = await getAccess(user.id);
      if (seesAll(a)) return [`company-${user.companyId}-${kind}`];
      const mine = a.myQueueIds.map(q => `queue-${q}-unassigned`);
      if (a.scope !== "sector") {
        return kind === "notification" || kind === "pending" ? mine : [];
      }
      return a.queueIds.map(q => `queue-${q}-${kind}`).concat(mine);
    };
    const joined = new Map<string, string[]>();
    const joinLive = async (kind: string) => {
      if (counters.incrementCounter(`live-${kind}`) !== 1) return;
      const rooms = await liveRooms(kind);
      joined.set(kind, rooms);
      socket.join(rooms);
    };
    const leaveLive = (kind: string) => {
      if (counters.decrementCounter(`live-${kind}`) !== 0) return;
      const rooms = joined.get(kind) || [];
      joined.delete(kind);
      // uma sala pode servir a mais de uma lista aberta
      const stillUsed = new Set(Array.from(joined.values()).flat());
      rooms.filter(r => !stillUsed.has(r)).forEach(r => socket.leave(r));
    };

    // O perfil mudou com a tela aberta: refaz as listas ao vivo e fecha as
    // conversas que saíram do alcance.
    socket.data.resyncLive = async () => {
      const before = Array.from(joined.values()).flat();
      await Promise.all(
        Array.from(joined.keys()).map(async kind =>
          joined.set(kind, await liveRooms(kind))
        )
      );
      const now = Array.from(joined.values()).flat();
      before.filter(r => !now.includes(r)).forEach(r => socket.leave(r));
      socket.join(now);
      const a = await getAccess(user.id);
      await Promise.all(
        Array.from(socket.rooms)
          .filter(r => /^\d+$/.test(r))
          .map(async r => {
            if (!(await canSeeTicket(a, Number(r)))) socket.leave(r);
          })
      );
    };

    socket.on("joinNotification", () => joinLive("notification"));
    socket.on("leaveNotification", () => leaveLive("notification"));

    const LISTS = ["open", "pending", "closed"];
    socket.on("joinTickets", (status: string) => {
      if (LISTS.includes(status)) joinLive(status);
    });
    socket.on("leaveTickets", (status: string) => {
      if (LISTS.includes(status)) leaveLive(status);
    });

    socket.on("presenceUpdate", async parameters => {
      const df = decoupledDriverServices.getFunction("presenceUpdate");

      if (df) {
        df(user, parameters);
      }
    });

    socket.emit("ready");
    return io;
  });
  return io;
};

/**
 * O perfil, o setor ou o cadastro mudou: refaz as salas de quem está online,
 * sem precisar sair e entrar de novo.
 */
export const refreshAccessRooms = async (companyId: number): Promise<void> => {
  if (!io) return;
  const sockets = Array.from(io.sockets.sockets.values()).filter(s =>
    s.rooms.has(`company-${companyId}-mainchannel`)
  );
  await Promise.all(
    sockets.map(async s => {
      const own = Array.from(s.rooms).find(r => /^user-\d+$/.test(r));
      if (!own) return;
      try {
        syncAccessRooms(s, await getAccess(Number(own.slice(5))));
        await s.data.resyncLive?.();
      } catch (e) {
        s.disconnect(); // usuário apagado
      }
    })
  );
};

export const getIO = (): SocketIO => {
  if (!io) {
    throw new AppError("Socket IO not initialized");
  }
  return io;
};

/**
 * Closes the Socket.IO server and all its client connections. Used during
 * graceful shutdown so open WebSocket connections don't keep the HTTP server
 * from closing.
 */
export const closeIO = async (): Promise<void> => {
  if (!io) {
    return;
  }

  await new Promise<void>(resolve => {
    io.close(() => resolve());
  });
};
