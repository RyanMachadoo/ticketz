import { Op } from "sequelize";
import Whatsapp from "../../models/Whatsapp";
import Ticket from "../../models/Ticket";
import Queue from "../../models/Queue";
import AppError from "../../errors/AppError";
import { logger } from "../../utils/logger";

/**
 * Fila padrão da conexão (14/12/2026, validado com o Ryan).
 *
 * Usuário não-admin só enxerga conversas das filas vinculadas a ele. Conversas
 * que chegam numa conexão SEM menu de filas (conexão oficial/EvoHub, ou QR Code
 * sem filas) ficavam com fila vazia e só os admins viam. Agora elas entram na
 * "fila padrão" da conexão.
 *
 * Conexão QR Code COM filas continua igual: o menu (ou a fila única) decide.
 */
export const usesDefaultQueue = (whatsapp: Whatsapp | null): boolean => {
  if (!whatsapp?.defaultQueueId) return false;
  if (whatsapp.channel === "whatsapp_oficial") return true;
  return !(whatsapp.queues && whatsapp.queues.length);
};

/** Fila padrão a aplicar num ticket sem fila desta conexão (ou null). */
export async function defaultQueueFor(whatsappId: number): Promise<number | null> {
  const whatsapp = await Whatsapp.findByPk(whatsappId, { include: ["queues"] });
  return usesDefaultQueue(whatsapp) ? whatsapp.defaultQueueId : null;
}

/**
 * Ao definir/alterar a fila padrão, move as conversas abertas ou aguardando
 * desta conexão que estão sem fila (as que hoje só o admin vê).
 */
export async function backfillDefaultQueue(whatsapp: Whatsapp): Promise<number> {
  if (!usesDefaultQueue(whatsapp)) return 0;
  const [count] = await Ticket.update(
    { queueId: whatsapp.defaultQueueId },
    {
      where: {
        whatsappId: whatsapp.id,
        companyId: whatsapp.companyId,
        queueId: null,
        status: { [Op.in]: ["open", "pending"] }
      }
    }
  );
  if (count) {
    logger.info(
      `[Fila padrão] conexão ${whatsapp.id}: ${count} conversa(s) sem fila movida(s) para a fila ${whatsapp.defaultQueueId}`
    );
  }
  return count;
}

/** Normaliza o defaultQueueId recebido da tela ("" / 0 = sem fila padrão). */
export async function cleanDefaultQueueId(companyId: number, value: any): Promise<number | null> {
  const id = Number(value) || null;
  if (!id) return null;
  const queue = await Queue.findOne({ where: { id, companyId } });
  if (!queue) throw new AppError("ERR_DEFAULT_QUEUE_NOT_FOUND", 400);
  return id;
}
