import AppError from "../../errors/AppError";
import AIAgent from "../../models/AIAgent";

/** Trava única de ativação: agente novo só liga depois de publicado. */
export function assertCanActivate(agent: AIAgent): void {
  if (!agent.isActive && agent.buildStatus === "draft")
    throw new AppError("ERR_AGENT_NOT_APPROVED", 409);
}
