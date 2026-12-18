import Bull from "bull";
import { logger } from "../utils/logger";
import { processFollowUps } from "../services/FollowUpServices/FollowUpService";

const connection = process.env.REDIS_URI || "";
const EVERY_MS = Number(process.env.FOLLOWUP_TICK_MS || 5 * 60 * 1000);

export const followUpQueue = new Bull("FollowUpQueue", connection, {
  defaultJobOptions: { removeOnComplete: true, removeOnFail: 100 }
});

/** Worker do follow-up autônomo da IA (18/12/2026): a cada 5 min. */
export async function startFollowUpQueue(): Promise<void> {
  try {
    const repeatables = await followUpQueue.getRepeatableJobs();
    await Promise.all(
      repeatables.map(r => followUpQueue.removeRepeatableByKey(r.key))
    );
  } catch (e) {
    // best-effort
  }

  followUpQueue.process("Tick", async () => {
    try {
      const n = await processFollowUps();
      if (n) logger.info(`[Follow-up] ${n} cliente(s) avaliado(s) neste ciclo`);
    } catch (err: any) {
      logger.error(`[Follow-up] erro no worker: ${err?.message}`);
    }
  });

  await followUpQueue.add(
    "Tick",
    {},
    { repeat: { every: EVERY_MS }, removeOnComplete: true, removeOnFail: 100 }
  );
  logger.info("[Follow-up] worker registrado (a cada 5 min)");
}

export default followUpQueue;
