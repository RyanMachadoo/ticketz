import Bull from "bull";
import { logger } from "../utils/logger";
import { processReminders } from "../services/AppointmentServices/AppointmentService";

const connection = process.env.REDIS_URI || "";

export const appointmentQueue = new Bull("AppointmentQueue", connection, {
  defaultJobOptions: { removeOnComplete: true, removeOnFail: 100 }
});

/** Worker dos agendamentos (18/12/2026): lembretes a cada 1 min. */
export async function startAppointmentQueue(): Promise<void> {
  try {
    const repeatables = await appointmentQueue.getRepeatableJobs();
    await Promise.all(
      repeatables.map(r => appointmentQueue.removeRepeatableByKey(r.key))
    );
  } catch (e) {
    // best-effort
  }
  appointmentQueue.process("Tick", async () => {
    try {
      const n = await processReminders();
      if (n) logger.info(`[Agenda] ${n} lembrete(s) processado(s)`);
    } catch (err: any) {
      logger.error(`[Agenda] erro no worker: ${err?.message}`);
    }
  });
  await appointmentQueue.add(
    "Tick",
    {},
    { repeat: { every: 60000 }, removeOnComplete: true, removeOnFail: 100 }
  );
  logger.info("[Agenda] worker registrado (a cada 1 min)");
}

export default appointmentQueue;
