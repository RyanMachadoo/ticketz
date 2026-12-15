import { Op } from "sequelize";
import CampaignShipping from "../../models/CampaignShipping";
import { logger } from "../../utils/logger";

/**
 * Status das campanhas enviadas pela conexão comum (QR Code / Baileys) —
 * relatórios de entrega (15/12/2026). Antes só ficava "enviado"; agora o
 * entregue/lido/falhou do WhatsApp é gravado no disparo, como já acontece na
 * conexão oficial.
 *
 * Escala do Baileys (WAMessageStatus): 0 erro | 1 pendente | 2 servidor |
 * 3 entregue | 4 lido | 5 reproduzido.
 */
export async function applyBaileysCampaignAck(
  wamid: string,
  status: number | undefined,
  reason?: string | null
): Promise<void> {
  if (!wamid || status === undefined || status === null) return;
  const now = new Date();
  try {
    if (status === 0) {
      await CampaignShipping.update(
        { ackStatus: "failed", ackFailedAt: now, failReason: reason || "falha no envio" } as any,
        { where: { wamid, ackReadAt: null } }
      );
    } else if (status >= 4) {
      await CampaignShipping.update(
        { ackStatus: "read", ackReadAt: now } as any,
        { where: { wamid, ackReadAt: null } }
      );
      // lida sem ter passado por "entregue": marca a entrega no mesmo instante
      await CampaignShipping.update({ ackDeliveredAt: now } as any, {
        where: { wamid, ackDeliveredAt: null }
      });
    } else if (status === 3) {
      await CampaignShipping.update(
        { ackStatus: "delivered", ackDeliveredAt: now } as any,
        { where: { wamid, ackDeliveredAt: null, ackStatus: { [Op.notIn]: ["read", "failed"] } } }
      );
    }
  } catch (err: any) {
    logger.warn(`[Campanha][auditoria] ack ${status} de ${wamid}: ${err?.message}`);
  }
}
