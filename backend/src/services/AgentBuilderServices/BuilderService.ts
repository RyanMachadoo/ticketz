import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import AIAgent from "../../models/AIAgent";
import AIAgentJob, { AIAgentJobKind } from "../../models/AIAgentJob";
import AIAgentVersion from "../../models/AIAgentVersion";
import AgentKnowledgeChunk from "../../models/AgentKnowledgeChunk";
import AgentKnowledgeDoc from "../../models/AgentKnowledgeDoc";
import Company from "../../models/Company";
import Queue from "../../models/Queue";
import User from "../../models/User";
import { logger } from "../../utils/logger";
import { formatCampaigns } from "../AIAgentServices/AgentPrompt";
import { hasSystemTools } from "../AIAgentServices/AgentSystemTools";
import {
  ESTOQUE_TOOL_NAME,
  executeTool
} from "../AIAgentServices/AgentToolRunner";
import { recordTrace } from "../AIAgentServices/AgentTraceService";
import { aiEnabled } from "../AIControlServices/AiControlService";
import {
  Blueprint,
  compileBlueprint,
  hashOf,
  reviewBlueprint,
  sanitizeBlueprint
} from "./blueprint";
import {
  convertPrompt,
  Credentials,
  diffBlueprints,
  generateBlueprint,
  improveBlueprint,
  Material,
  Usage
} from "./builderAi";
import {
  buildScenarios,
  customScenarios,
  PASS_SCORE,
  prepareRuntime,
  runScenarios,
  ScenarioResult
} from "./simulator";

/**
 * Rascunho, prova e publicação dos agentes (22/12/2026, validado com o Ryan).
 *
 *  - Editar mexe só no RASCUNHO; o atendimento muda ao publicar.
 *  - Só publica o que passou na prova, do jeito que foi provado. O admin pode
 *    publicar mesmo assim, e isso fica registrado na versão.
 *  - Agente anterior à time-line segue com o texto dele até ser convertido.
 */
const STALE_MS = 10 * 60 * 1000;
const KEEP_JOBS = 15;

export async function findAgent(id: any, companyId: number): Promise<AIAgent> {
  const agent = await AIAgent.findOne({
    where: { id: Number(id) || 0, companyId }
  });
  if (!agent) throw new AppError("ERR_NO_AGENT_FOUND", 404);
  return agent;
}

const workingBlueprint = (agent: AIAgent): Blueprint | null => {
  const raw = agent.draft?.blueprint || agent.blueprint;
  return raw ? sanitizeBlueprint(raw) : null;
};

/** Texto que seria publicado agora (ou o atual, no agente ainda em texto). */
const workingPrompt = (agent: AIAgent): string => {
  const b = workingBlueprint(agent);
  return b ? compileBlueprint(b) : agent.systemPrompt || "";
};

/** Tudo que muda a resposta e está sendo provado. */
async function contentHash(agent: AIAgent): Promise<string> {
  const docs = await AgentKnowledgeDoc.findAll({
    where: { agentId: agent.id },
    attributes: ["id"],
    order: [["id", "ASC"]]
  });
  return hashOf([
    workingPrompt(agent),
    agent.model,
    agent.tools || [],
    agent.systemTools || {},
    docs.map(d => d.id)
  ]);
}

const jobView = (job: AIAgentJob | null) =>
  job && {
    id: job.id,
    kind: job.kind,
    status: job.status,
    progress: job.progress,
    result: job.result,
    score: job.score === null ? null : Number(job.score),
    passed: job.passed,
    costUsd: job.costUsd === null ? null : Number(job.costUsd),
    error: job.error,
    createdAt: job.createdAt
  };

const lastJob = (agentId: number, kind: AIAgentJobKind, extra: any = {}) =>
  AIAgentJob.findOne({
    where: { agentId, kind, ...extra },
    order: [["id", "DESC"]]
  });

/** Trabalho interrompido (servidor reiniciou) não pode travar a tela. */
async function releaseStale(agentId: number): Promise<void> {
  await AIAgentJob.update(
    { status: "failed", error: "ERR_AGENT_JOB_INTERRUPTED" },
    {
      where: {
        agentId,
        status: "running",
        updatedAt: { [Op.lt]: new Date(Date.now() - STALE_MS) }
      }
    }
  );
}

export async function getBuild(id: any, companyId: number): Promise<any> {
  const agent = await findAgent(id, companyId);
  await releaseStale(agent.id);
  const blueprint = workingBlueprint(agent);
  const [hash, test, convert, improve, running, failed, versions] =
    await Promise.all([
      contentHash(agent),
      lastJob(agent.id, "test", { status: "done" }),
      lastJob(agent.id, "convert", { status: "done" }),
      lastJob(agent.id, "improve", { status: "done" }),
      AIAgentJob.findOne({ where: { agentId: agent.id, status: "running" } }),
      AIAgentJob.findOne({
        where: { agentId: agent.id },
        order: [["id", "DESC"]]
      }),
      AIAgentVersion.findAll({
        where: { agentId: agent.id },
        attributes: ["id", "number", "score", "forced", "createdAt", "blueprint"],
        include: [{ model: User, attributes: ["id", "name"] }],
        order: [["number", "DESC"]],
        limit: 20
      })
    ]);
  const current = !!test && test.contentHash === hash;
  return {
    id: agent.id,
    buildStatus: agent.buildStatus,
    isActive: agent.isActive,
    legacy: !blueprint,
    published: !!agent.blueprint,
    hasDraft: !!agent.draft,
    blueprint,
    draftQueueIds: agent.draft?.queueIds || null,
    prompt: workingPrompt(agent),
    livePrompt: agent.systemPrompt || "",
    checks: blueprint ? reviewBlueprint(blueprint) : [],
    passScore: PASS_SCORE,
    // approved: a última prova passou e nada mudou desde então
    approval: current ? (test.passed ? "approved" : "failed") : test ? "changed" : "untested",
    test: jobView(test),
    convert: agent.blueprint ? null : jobView(convert),
    // correção só vale para a prova que ela corrigiu
    improve:
      improve && current && improve.id > test.id && !improve.result?.used
        ? jobView(improve)
        : null,
    running: jobView(running),
    failed: failed?.status === "failed" ? jobView(failed) : null,
    versions: versions.map(v => ({
      id: v.id,
      number: v.number,
      score: v.score === null ? null : Number(v.score),
      forced: v.forced,
      text: !v.blueprint,
      by: v.user?.name || null,
      createdAt: v.createdAt
    }))
  };
}

const same = (a: any, b: any) =>
  JSON.stringify(sanitizeBlueprint(a)) === JSON.stringify(sanitizeBlueprint(b));

export async function saveDraft(
  id: any,
  companyId: number,
  data: any
): Promise<any> {
  const agent = await findAgent(id, companyId);
  if (await AIAgentJob.count({ where: { agentId: agent.id, status: "running" } }))
    throw new AppError("ERR_AGENT_JOB_RUNNING", 409);
  const draft: any = { ...(agent.draft || {}) };
  if (data?.blueprint) draft.blueprint = sanitizeBlueprint(data.blueprint);
  if (Array.isArray(data?.queueIds))
    draft.queueIds = data.queueIds.map(Number).filter(Boolean);
  // Igual ao publicado: não há rascunho.
  if (draft.blueprint && agent.blueprint && same(draft.blueprint, agent.blueprint))
    delete draft.blueprint;
  await agent.update({ draft: Object.keys(draft).length ? draft : null });
  return getBuild(id, companyId);
}

/** Descarta a edição e volta ao que está no ar. */
export async function discardDraft(id: any, companyId: number): Promise<any> {
  const agent = await findAgent(id, companyId);
  if (agent.buildStatus === "draft")
    throw new AppError("ERR_AGENT_NOTHING_PUBLISHED", 400);
  await agent.update({ draft: null });
  return getBuild(id, companyId);
}

/* ------------------------------------------------------------- trabalhos -- */

const describeError = (err: any): string => {
  const status = Number(err?.response?.status || 0);
  const message = String(
    err?.response?.data?.error?.message || err?.message || ""
  );
  if (status === 401 || status === 403) return "ERR_AGENT_KEY_INVALID";
  if (/credit balance|billing/i.test(message)) return "ERR_AGENT_NO_CREDIT";
  if (status === 404) return "ERR_AGENT_MODEL_UNAVAILABLE";
  if (/^ERR_[A-Z_]+$/.test(message)) return message;
  return "ERR_AGENT_BUILDER_FAILED";
};

async function materialOf(agent: AIAgent): Promise<Material> {
  const chunks = await AgentKnowledgeChunk.findAll({
    where: { agentId: agent.id, companyId: agent.companyId },
    attributes: ["content"],
    order: [["docId", "ASC"], ["ord", "ASC"]],
    limit: 40
  });
  const kinds = (agent.tools || []).map((t: any) =>
    t?.kind === "estoque"
      ? "consulta ao estoque de veículos em tempo real"
      : t?.kind === "transfer"
        ? ""
        : `${t?.name || ""}: ${t?.description || ""}`
  );
  return {
    docs: chunks
      .map(c => c.content)
      .join("\n\n")
      .slice(0, 20000),
    tools: [
      "transferir o atendimento para uma pessoa, com resumo",
      "anotar informações do cliente na memória",
      chunks.length ? "consultar a base de conhecimento" : "",
      hasSystemTools(agent)
        ? "trabalhar no CRM: negócio, etapa, tarefa, etiqueta, nota e agenda"
        : "",
      ...kinds
    ]
      .filter(Boolean)
      .map(x => `- ${x}`)
      .join("\n"),
    campaigns: formatCampaigns(agent.campaigns)
  };
}

type JobOutput = { result: any; score?: number; passed?: boolean };
type Worker = (tools: {
  agent: AIAgent;
  creds: Credentials;
  usage: Usage;
  progress: (done: number, total: number) => Promise<void>;
}) => Promise<JobOutput>;

async function runJob(job: AIAgentJob, agent: AIAgent, worker: Worker) {
  const usage = new Usage();
  const started = Date.now();
  const progress = async (done: number, total: number) => {
    await job.update({ progress: { done, total } });
  };
  let error = "";
  try {
    const out = await worker({
      agent,
      usage,
      progress,
      creds: {
        apiKey: agent.apiKey,
        workspaceId: agent.anthropicWorkspaceId || undefined
      }
    });
    await job.update({
      status: "done",
      result: out.result,
      score: out.score ?? null,
      passed: out.passed ?? null,
      costUsd: usage.cost()
    } as any);
  } catch (err: any) {
    error = describeError(err);
    logger.warn(
      `[Criador de agentes] ${job.kind} do agente ${agent.id} falhou: ${err?.response?.status || ""} ${err?.response?.data?.error?.message || err?.message}`
    );
    await job
      .update({ status: "failed", error, costUsd: usage.cost() } as any)
      .catch(() => null);
  }
  // Custo da criação aparece junto com o do atendimento.
  await Promise.all(
    Object.entries(usage.byModel).map(([model, u]) =>
      recordTrace({
        companyId: agent.companyId,
        ticketId: null as any,
        agentId: agent.id,
        model,
        inputTokens: u.input,
        outputTokens: u.output,
        latencyMs: Date.now() - started,
        steps: 1,
        toolCalls: [{ name: `criador:${job.kind}`, status: error ? "error" : "ok" }],
        guardrailEvents: [],
        status: error ? "error" : "ok",
        error
      })
    )
  );
  // Guarda só os últimos trabalhos de cada agente (as conversas são grandes).
  const old = await AIAgentJob.findAll({
    where: { agentId: agent.id },
    attributes: ["id"],
    order: [["id", "DESC"]],
    offset: KEEP_JOBS
  });
  if (old.length)
    await AIAgentJob.destroy({ where: { id: old.map(o => o.id) } });
}

const generateWorker: Worker = async ({ agent, creds, usage }) => {
  const current = workingBlueprint(agent)!;
  const blueprint = await generateBlueprint({
    creds,
    usage,
    current,
    material: await materialOf(agent)
  });
  await agent.reload();
  await agent.update({ draft: { ...(agent.draft || {}), blueprint } });
  return {
    result: { pending: blueprint.questions.filter(q => !q.answer).length }
  };
};

const convertWorker: Worker = async ({ agent, creds, usage, progress }) => {
  const company = await Company.findByPk(agent.companyId, {
    attributes: ["name"]
  });
  await progress(0, 2);
  const { blueprint, omissions } = await convertPrompt({
    creds,
    usage,
    agentName: agent.name,
    company: company?.name || "",
    oldPrompt: agent.systemPrompt || "",
    onStep: () => progress(1, 2)
  });
  await agent.reload();
  await agent.update({ draft: { ...(agent.draft || {}), blueprint } });
  return { result: { omissions } };
};

const improveWorker: Worker = async ({ agent, creds, usage }) => {
  const test = await lastJob(agent.id, "test", { status: "done" });
  const problems = ((test?.result?.results || []) as ScenarioResult[]).flatMap(
    r =>
      r.problems
        .map(x => ({ scenario: r.name, ...x }))
        .concat(
          r.severe && !r.problems.length
            ? [{ scenario: r.name, excerpt: "", problem: r.severe, fix: "" }]
            : []
        )
  );
  if (!problems.length) throw new Error("ERR_AGENT_NOTHING_TO_FIX");
  const current = workingBlueprint(agent)!;
  const { blueprint, summary } = await improveBlueprint({
    creds,
    usage,
    current,
    problems,
    material: await materialOf(agent)
  });
  return {
    result: { blueprint, summary, changes: diffBlueprints(current, blueprint) }
  };
};

const testWorker =
  (newCustomers: boolean): Worker =>
  async ({ agent, creds, usage, progress }) => {
    const blueprint = workingBlueprint(agent) || sanitizeBlueprint({});
    const systemPrompt = workingPrompt(agent);
    const candidate = Object.assign(Object.create(agent), {}) as AIAgent;
    // Cópia só para a prova: o agente no ar não muda.
    const values: any = { ...(agent.toJSON() as any), systemPrompt };
    Object.keys(values).forEach(k =>
      Object.defineProperty(candidate, k, { value: values[k] })
    );
    const [chunks, systemActions] = await Promise.all([
      AgentKnowledgeChunk.count({ where: { agentId: agent.id } }),
      aiEnabled(agent.companyId, "systemActions")
    ]);
    const runtime = await prepareRuntime({
      creds,
      usage,
      agent: candidate,
      hasKnowledge: chunks > 0,
      systemActions
    });

    // Refazer a prova usa os mesmos clientes, para comparar; "clientes novos"
    // confere se o agente não decorou a prova.
    const previous = newCustomers
      ? null
      : await lastJob(agent.id, "test", { status: "done" });
    let scenarios = ((previous?.result?.results || []) as ScenarioResult[])
      .filter(r => r.key !== "custom")
      .map(({ key, name, profile, opening, hidden, expected }) => ({
        key,
        name,
        profile,
        opening,
        hidden,
        expected
      }));
    if (!scenarios.length) {
      let stock = "";
      if ((agent.tools || []).some((t: any) => t?.kind === "estoque")) {
        const r = await executeTool(ESTOQUE_TOOL_NAME, {}, agent.tools, {
          companyId: agent.companyId,
          ticketId: 0,
          contactName: "",
          contactNumber: ""
        }).catch(() => null);
        if (r && !r.isError)
          stock = `Amostra do estoque de hoje, para os pedidos fazerem sentido:\n${r.content.slice(0, 2000)}`;
      }
      scenarios = await buildScenarios({
        creds,
        usage,
        blueprint,
        systemPrompt,
        stock
      });
    }
    const all = scenarios.concat(customScenarios(blueprint));
    await progress(0, all.length);
    const out = await runScenarios(runtime, all, done =>
      progress(done, all.length)
    );
    return {
      result: { results: out.results },
      score: out.score,
      passed: out.passed
    };
  };

export async function startJob(
  id: any,
  companyId: number,
  userId: number,
  kind: AIAgentJobKind,
  options: { newCustomers?: boolean } = {}
): Promise<any> {
  const agent = await findAgent(id, companyId);
  if (!agent.apiKey) throw new AppError("ERR_AGENT_NO_KEY", 400);
  await releaseStale(agent.id);
  if (await AIAgentJob.count({ where: { agentId: agent.id, status: "running" } }))
    throw new AppError("ERR_AGENT_JOB_RUNNING", 409);
  const blueprint = workingBlueprint(agent);
  if (kind === "convert" && (agent.blueprint || !agent.systemPrompt?.trim()))
    throw new AppError("ERR_AGENT_NOTHING_TO_CONVERT", 400);
  if ((kind === "generate" || kind === "improve") && !blueprint)
    throw new AppError("ERR_AGENT_CONVERT_FIRST", 400);
  if (kind === "test" && blueprint) {
    if (reviewBlueprint(blueprint).some(c => c.level === "block"))
      throw new AppError("ERR_AGENT_INCOMPLETE", 400);
  }
  const worker = {
    generate: generateWorker,
    convert: convertWorker,
    improve: improveWorker,
    test: testWorker(!!options.newCustomers)
  }[kind];
  const job = await AIAgentJob.create({
    companyId,
    agentId: agent.id,
    userId,
    kind,
    status: "running",
    contentHash: kind === "test" ? await contentHash(agent) : null
  } as any);
  // Segue em segundo plano; a tela acompanha pelo trabalho.
  runJob(job, agent, worker).catch(e =>
    logger.error(`[Criador de agentes] trabalho ${job.id}: ${e?.message}`)
  );
  return jobView(job);
}

export async function getJob(
  id: any,
  jobId: any,
  companyId: number
): Promise<any> {
  const agent = await findAgent(id, companyId);
  await releaseStale(agent.id);
  const job = await AIAgentJob.findOne({
    where: { id: Number(jobId) || 0, agentId: agent.id }
  });
  if (!job) throw new AppError("ERR_NOT_FOUND", 404);
  // Enquanto roda, a tela só precisa do andamento.
  return { ...jobView(job), result: undefined };
}

/** Aceita a correção proposta: vira o rascunho e pede nova prova. */
export async function acceptImprovement(
  id: any,
  companyId: number
): Promise<any> {
  const agent = await findAgent(id, companyId);
  const build = await getBuild(id, companyId);
  if (!build.improve) throw new AppError("ERR_AGENT_IMPROVEMENT_OUTDATED", 409);
  await agent.update({
    draft: {
      ...(agent.draft || {}),
      blueprint: sanitizeBlueprint(build.improve.result.blueprint)
    }
  });
  await AIAgentJob.update(
    { result: { ...build.improve.result, used: true } },
    { where: { id: build.improve.id } }
  );
  return getBuild(id, companyId);
}

/* ------------------------------------------------------------ publicação -- */

async function addVersion(
  agent: AIAgent,
  userId: number | null,
  data: { blueprint: any; systemPrompt: string; score: number | null; forced: boolean }
): Promise<void> {
  const last = ((await AIAgentVersion.max("number", {
    where: { agentId: agent.id }
  })) || 0) as number;
  await AIAgentVersion.create({
    companyId: agent.companyId,
    agentId: agent.id,
    userId,
    number: last + 1,
    ...data
  } as any);
}

/** Primeira publicação de um agente antigo: guarda o texto que estava no ar. */
async function keepOriginal(agent: AIAgent): Promise<void> {
  if (
    !agent.blueprint &&
    agent.systemPrompt?.trim() &&
    !(await AIAgentVersion.count({ where: { agentId: agent.id } }))
  )
    await addVersion(agent, null, {
      blueprint: null,
      systemPrompt: agent.systemPrompt,
      score: null,
      forced: false
    });
}

export async function publish(
  id: any,
  companyId: number,
  user: { id: number; admin: boolean },
  options: { force?: boolean; activate?: boolean; queueIds?: any }
): Promise<any> {
  const agent = await findAgent(id, companyId);
  const blueprint = workingBlueprint(agent);
  if (!blueprint) throw new AppError("ERR_AGENT_CONVERT_FIRST", 400);
  if (await AIAgentJob.count({ where: { agentId: agent.id, status: "running" } }))
    throw new AppError("ERR_AGENT_JOB_RUNNING", 409);
  if (reviewBlueprint(blueprint).some(c => c.level === "block"))
    throw new AppError("ERR_AGENT_INCOMPLETE", 400);
  if (options.activate && !agent.apiKey)
    throw new AppError("ERR_AGENT_NO_KEY", 400);

  const test = await lastJob(agent.id, "test", { status: "done" });
  const tested = !!test && test.contentHash === (await contentHash(agent));
  const approved = tested && test.passed;
  if (!approved && !options.force)
    throw new AppError("ERR_AGENT_NOT_APPROVED", 409);
  if (!approved && !user.admin) throw new AppError("ERR_NO_PERMISSION", 403);

  const systemPrompt = compileBlueprint(blueprint);
  await keepOriginal(agent);
  await addVersion(agent, user.id, {
    blueprint,
    systemPrompt,
    score: tested ? Number(test.score) : null,
    forced: !approved
  });
  const queueIds = Array.isArray(options.queueIds)
    ? options.queueIds
    : agent.draft?.queueIds;
  await agent.update({
    blueprint,
    systemPrompt,
    draft: null,
    buildStatus: approved ? "approved" : "forced",
    ...(options.activate ? { isActive: true } : {})
  });
  if (Array.isArray(queueIds)) await setQueues(agent, queueIds);
  logger.info(
    `[Criador de agentes] agente ${agent.id} (${agent.name}) publicado pelo usuário ${user.id}${approved ? ` com nota ${test.score}` : " SEM aprovação na prova"}`
  );
  return getBuild(id, companyId);
}

/** Vincula as filas ao agente e solta as que saíram da seleção. */
export async function setQueues(agent: AIAgent, raw: any[]): Promise<void> {
  const ids = raw.map(Number).filter(Boolean);
  await Queue.update(
    { aiAgentId: null },
    {
      where: {
        aiAgentId: agent.id,
        companyId: agent.companyId,
        ...(ids.length ? { id: { [Op.notIn]: ids } } : {})
      }
    }
  );
  if (ids.length)
    await Queue.update(
      { aiAgentId: agent.id },
      { where: { id: ids, companyId: agent.companyId } }
    );
}

/** Volta uma versão que já esteve no ar. Vale na hora. */
export async function restoreVersion(
  id: any,
  number: any,
  companyId: number,
  userId: number
): Promise<any> {
  const agent = await findAgent(id, companyId);
  const version = await AIAgentVersion.findOne({
    where: { agentId: agent.id, number: Number(number) || 0 }
  });
  if (!version) throw new AppError("ERR_NOT_FOUND", 404);
  await addVersion(agent, userId, {
    blueprint: version.blueprint,
    systemPrompt: version.systemPrompt,
    score: version.score === null ? null : Number(version.score),
    forced: version.forced
  });
  await agent.update({
    blueprint: version.blueprint,
    systemPrompt: version.systemPrompt,
    draft: null,
    buildStatus: version.blueprint
      ? version.forced
        ? "forced"
        : "approved"
      : null
  } as any);
  return getBuild(id, companyId);
}
