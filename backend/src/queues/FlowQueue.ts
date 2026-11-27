import Bull from "bull";
import { logger } from "../utils/logger";
import { processDueTasks } from "../services/FlowServices/FlowEngine";

const connection = process.env.REDIS_URI || "";

export const flowQueue = new Bull("FlowQueue", connection, {
  defaultJobOptions: { removeOnComplete: true, removeOnFail: 100 }
});

/**
 * Worker dos fluxos (CRM fase 2): a cada 30 s executa as tarefas vencidas
 * (esperas que terminaram, prazos de resposta, reenvios). O que acontece "na
 * hora" já é processado no momento do evento; o worker cobre o agendado e
 * qualquer coisa que tenha ficado para trás (ex.: reinício do servidor).
 */
export async function startFlowQueue(): Promise<void> {
  try {
    const repeatables = await flowQueue.getRepeatableJobs();
    await Promise.all(repeatables.map(r => flowQueue.removeRepeatableByKey(r.key)));
  } catch (e) {
    // best-effort
  }

  flowQueue.process("Tick", async () => {
    try {
      const n = await processDueTasks();
      if (n) logger.info(`[Fluxos] worker: ${n} tarefa(s) processada(s)`);
    } catch (err: any) {
      logger.error(`[Fluxos] erro no worker: ${err?.message}`);
    }
  });

  await flowQueue.add("Tick", {}, { repeat: { every: 30000 }, removeOnComplete: true, removeOnFail: 100 });
  logger.info("[Fluxos] worker registrado (a cada 30 s)");
}

export default flowQueue;
