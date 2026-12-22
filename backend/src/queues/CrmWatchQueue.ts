import Bull from "bull";
import { logger } from "../utils/logger";
import { processCrmWatch } from "../services/CrmWatchServices/CrmWatchService";

const connection = process.env.REDIS_URI || "";
const EVERY_MS = Number(process.env.CRM_WATCH_TICK_MS || 60 * 1000);

export const crmWatchQueue = new Bull("CrmWatchQueue", connection, {
  defaultJobOptions: { removeOnComplete: true, removeOnFail: 100 }
});

/** Worker do CRM no atendimento humano (22/12/2026): a cada 1 min. */
export async function startCrmWatchQueue(): Promise<void> {
  try {
    const repeatables = await crmWatchQueue.getRepeatableJobs();
    await Promise.all(
      repeatables.map(r => crmWatchQueue.removeRepeatableByKey(r.key))
    );
  } catch (e) {
    // best-effort
  }

  crmWatchQueue.process("Tick", async () => {
    try {
      const n = await processCrmWatch();
      if (n) logger.info(`[CRM no atendimento] ${n} conversa(s) lida(s)`);
    } catch (err: any) {
      logger.error(`[CRM no atendimento] erro no worker: ${err?.message}`);
    }
  });

  await crmWatchQueue.add(
    "Tick",
    {},
    { repeat: { every: EVERY_MS }, removeOnComplete: true, removeOnFail: 100 }
  );
  logger.info("[CRM no atendimento] worker registrado (a cada 1 min)");
}

export default crmWatchQueue;
