import Bull from "bull";
import { logger } from "../utils/logger";
import { processContents } from "../services/ContentServices/ContentService";

const connection = process.env.REDIS_URI || "";

export const contentQueue = new Bull("ContentQueue", connection, {
  defaultJobOptions: { removeOnComplete: true, removeOnFail: 100 }
});

/**
 * Worker do conteúdo recorrente (CRM fase 5): a cada minuto gera as
 * ocorrências vencidas e envia a fila respeitando horário, limite por minuto,
 * opt-out e limites por categoria/teto geral.
 */
export async function startContentQueue(): Promise<void> {
  try {
    const repeatables = await contentQueue.getRepeatableJobs();
    await Promise.all(repeatables.map(r => contentQueue.removeRepeatableByKey(r.key)));
  } catch (e) {
    // best-effort
  }

  contentQueue.process("Tick", async () => {
    try {
      await processContents();
    } catch (err: any) {
      logger.error(`[Conteúdos] erro no worker: ${err?.message}`);
    }
  });

  await contentQueue.add("Tick", {}, { repeat: { every: 60000 }, removeOnComplete: true, removeOnFail: 100 });
  logger.info("[Conteúdos] worker registrado (a cada 1 min)");
}

export default contentQueue;
