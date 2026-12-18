import Bull from "bull";
import { logger } from "../utils/logger";
import { processDueTasks } from "../services/CrmServices/TaskService";

const connection = process.env.REDIS_URI || "";

export const taskQueue = new Bull("CrmTaskQueue", connection, {
  defaultJobOptions: { removeOnComplete: true, removeOnFail: 100 }
});

/** Worker das tarefas do CRM (18/12/2026): a cada minuto avisa as que venceram. */
export async function startTaskQueue(): Promise<void> {
  try {
    const repeatables = await taskQueue.getRepeatableJobs();
    await Promise.all(
      repeatables.map(r => taskQueue.removeRepeatableByKey(r.key))
    );
  } catch (e) {
    // best-effort
  }

  taskQueue.process("Tick", async () => {
    try {
      await processDueTasks();
    } catch (err: any) {
      logger.error(`[Tarefas] erro no worker: ${err?.message}`);
    }
  });

  await taskQueue.add(
    "Tick",
    {},
    { repeat: { every: 60000 }, removeOnComplete: true, removeOnFail: 100 }
  );
  logger.info("[Tarefas] worker registrado (a cada 1 min)");
}

export default taskQueue;
