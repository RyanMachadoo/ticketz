import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useHistory, useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Typography
} from "@material-ui/core";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import ConfirmationModal from "../../components/ConfirmationModal";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import NewAgent from "./NewAgent";
import Timeline from "./Timeline";
import RoleStep from "./RoleStep";
import VoiceStep from "./VoiceStep";
import ScriptStep from "./ScriptStep";
import KnowledgeStep from "./KnowledgeStep";
import ActionsStep from "./ActionsStep";
import LimitsStep from "./LimitsStep";
import TestStep from "./TestStep";
import { grade, STEPS, t, toConfig, toPayload } from "./shared";

/**
 * Criação e edição de agentes de IA em time-line (22/12/2026, validado com o
 * Ryan). Editar mexe no rascunho; o atendimento muda ao publicar.
 */
const useStyles = makeStyles(theme => ({
  header: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: theme.spacing(1),
    [theme.breakpoints.down("xs")]: { justifyContent: "flex-start" }
  },
  body: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    gap: theme.spacing(2),
    [theme.breakpoints.down("sm")]: { flexDirection: "column", gap: 4 }
  },
  panel: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "column"
  },
  content: {
    flex: 1,
    overflowY: "auto",
    padding: theme.spacing(3),
    [theme.breakpoints.down("xs")]: { padding: theme.spacing(2) },
    ...theme.scrollbarStyles
  },
  inner: { maxWidth: 780 },
  stepTitle: { fontSize: 20, fontWeight: 700 },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing(1),
    padding: theme.spacing(1.25, 2),
    borderTop: `1px solid ${theme.palette.divider}`
  },
  job: {
    padding: theme.spacing(2),
    marginBottom: theme.spacing(2),
    borderRadius: 10,
    backgroundColor: theme.palette.action.hover
  },
  locked: { opacity: 0.45, pointerEvents: "none" }
}));

const AgentEditor = ({ agentId }) => {
  const classes = useStyles();
  const history = useHistory();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const isAdmin = user?.profile === "admin";

  const [build, setBuild] = useState(null);
  const [bp, setBpState] = useState(null);
  const [cfg, setCfgState] = useState(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [dirty, setDirty] = useState({ bp: false, cfg: false });
  const [saving, setSaving] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [job, setJob] = useState(null);
  const [lists, setLists] = useState({
    queues: [],
    connections: [],
    agents: []
  });
  const content = useRef(null);

  const wanted = new URLSearchParams(location.search).get("step");
  const step = STEPS.includes(wanted) ? wanted : "role";
  const isDirty = dirty.bp || dirty.cfg;

  const setBp = data => {
    setBpState(b => ({ ...b, ...data }));
    setDirty(d => ({ ...d, bp: true }));
  };
  const setCfg = data => {
    setCfgState(c => ({ ...c, ...data }));
    setDirty(d => ({ ...d, cfg: true }));
  };
  const applyBuild = useCallback(b => {
    setBuild(b);
    setBpState(b.blueprint);
    setJob(b.running);
  }, []);

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([
        api.get(`/ai-agents/${agentId}`),
        api.get(`/ai-agents/${agentId}/builder`)
      ]);
      setCfgState(toConfig(a.data, b.data));
      setHasApiKey(a.data.hasApiKey);
      applyBuild(b.data);
      setDirty({ bp: false, cfg: false });
      return b.data;
    } catch (err) {
      toastError(err);
      history.replace("/ai-agents");
      return null;
    }
  }, [agentId, applyBuild, history]);

  useEffect(() => {
    load();
    const safe = p =>
      p.then(r => (Array.isArray(r.data) ? r.data : [])).catch(() => []);
    Promise.all([
      safe(api.get("/queue")),
      safe(api.get("/whatsapp", { params: { session: 0 } })),
      safe(api.get("/ai-agents"))
    ]).then(([queues, connections, agents]) =>
      setLists({ queues, connections, agents })
    );
  }, [load]);

  // Acompanha o trabalho da IA até terminar.
  const jobId = job?.status === "running" ? job.id : null;
  useEffect(() => {
    if (!jobId) return undefined;
    let timer = null;
    let stop = false;
    const tick = async () => {
      try {
        const { data } = await api.get(`/ai-agents/${agentId}/jobs/${jobId}`);
        if (stop) return;
        if (data.status === "running") {
          setJob(data);
          timer = setTimeout(tick, 2000);
          return;
        }
        await load();
        if (data.status === "failed") toastError(data.error);
        else toast.success(t(`jobs.${data.kind}.done`));
      } catch (err) {
        // rede instável: tenta de novo
        if (!stop) timer = setTimeout(tick, 5000);
      }
    };
    timer = setTimeout(tick, 1200);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [jobId, agentId, load]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = e => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  /** Grava o que mudou. Devolve false se não deu. */
  const save = async () => {
    if (!isDirty) return true;
    if (cfg.name.trim().length < 2) {
      toast.error(i18n.t("aiAgents.modal.invalidName"));
      return false;
    }
    setSaving(true);
    try {
      if (dirty.cfg) {
        const { data } = await api.put(
          `/ai-agents/${agentId}`,
          toPayload(cfg, build.legacy)
        );
        setHasApiKey(data.hasApiKey);
        setCfgState(c => ({ ...c, apiKey: "" }));
      }
      const { data: b } = dirty.bp
        ? await api.put(`/ai-agents/${agentId}/builder`, { blueprint: bp })
        : await api.get(`/ai-agents/${agentId}/builder`);
      applyBuild(b);
      setDirty({ bp: false, cfg: false });
      return true;
    } catch (err) {
      toastError(err);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const goTo = async next => {
    if (next === step || !(await save())) return;
    history.push(`/ai-agents/${agentId}?step=${next}`);
    if (content.current) content.current.scrollTop = 0;
  };

  const startJob = async (kind, options = {}) => {
    if (!(await save())) return;
    try {
      const { data } = await api.post(`/ai-agents/${agentId}/builder/jobs`, {
        kind,
        ...options
      });
      setJob(data);
      if (content.current) content.current.scrollTop = 0;
    } catch (err) {
      toastError(err);
    }
  };

  // Ações que devolvem o agente atualizado.
  const act = async (request, message) => {
    if (!(await save())) return;
    setSaving(true);
    try {
      await request();
      await load();
      if (message) toast.success(message);
    } catch (err) {
      toastError(err);
    }
    setSaving(false);
  };
  const publish = options =>
    act(
      () =>
        api.post(`/ai-agents/${agentId}/builder/publish`, {
          ...options,
          queueIds: cfg.queueIds
        }),
      t(options.activate ? "publish.doneActive" : "publish.done")
    );
  const restore = number =>
    act(
      () => api.post(`/ai-agents/${agentId}/restore/${number}`),
      t("versions.restored")
    );
  const acceptImprovement = async () => {
    try {
      await api.post(`/ai-agents/${agentId}/builder/accept`);
      await load();
      const { data } = await api.post(`/ai-agents/${agentId}/builder/jobs`, {
        kind: "test"
      });
      setJob(data);
      if (content.current) content.current.scrollTop = 0;
    } catch (err) {
      toastError(err);
    }
  };

  const status = useMemo(() => {
    if (!build || !cfg) return {};
    const warns = s => build.checks.some(c => c.step === s);
    const state = (s, done) => (warns(s) ? "warn" : done ? "done" : "todo");
    const actions =
      Object.values(cfg.systemTools).filter(v => v && v !== "off").length +
      cfg.tools.length;
    const pending = build.checks.find(c => c.key === "questions")?.count;
    if (!bp)
      return {
        role: { state: hasApiKey ? "done" : "warn", text: cfg.name },
        voice: { state: "todo", text: t("convert.short") },
        script: { state: "warn", text: t("convert.short") },
        knowledge: { state: "todo" },
        actions: {
          state: actions ? "done" : "todo",
          text: t("status.actions", { count: actions })
        },
        limits: { state: "todo" },
        test: {
          state: build.test
            ? build.approval === "approved"
              ? "done"
              : "warn"
            : "todo"
        }
      };
    return {
      role: {
        state: hasApiKey ? state("role", !!bp.goal) : "warn",
        text: hasApiKey ? t(`areas.${bp.area}.name`) : t("status.noKey")
      },
      voice: { state: state("voice", true), text: bp.persona.name },
      script: {
        state: state("script", true),
        text: t("status.stages", { count: bp.stages.length })
      },
      knowledge: {
        state: state("knowledge", true),
        text: pending
          ? t("status.pending", { count: pending })
          : t("status.known", { count: bp.questions.length + bp.rules.length })
      },
      actions: {
        state: actions ? "done" : "todo",
        text: t("status.actions", { count: actions })
      },
      limits: {
        state: state("limits", true),
        text: t("status.handoff", { count: bp.handoff.length })
      },
      test: {
        state:
          build.approval === "approved"
            ? "done"
            : build.approval === "untested"
              ? "todo"
              : "warn",
        text:
          build.approval === "untested"
            ? t("status.untested")
            : build.approval === "changed"
              ? t("status.changed")
              : t("status.score", { n: grade(build.test.score) })
      }
    };
  }, [build, bp, cfg, hasApiKey]);

  if (!build || !cfg) {
    return (
      <MainContainer>
        <div style={{ padding: 40, textAlign: "center" }}>
          <CircularProgress />
        </div>
      </MainContainer>
    );
  }

  const running = job?.status === "running" ? job : null;
  const index = STEPS.indexOf(step);
  const props = { bp, setBp, cfg, setCfg, hasApiKey };
  const live = build.isActive
    ? "active"
    : build.published || build.legacy
      ? "off"
      : "draft";

  return (
    <MainContainer>
      <ConfirmationModal
        title={t("discard.title")}
        open={discard}
        onClose={() => setDiscard(false)}
        onConfirm={() =>
          act(
            () => api.delete(`/ai-agents/${agentId}/builder`),
            t("discard.done")
          )
        }
      >
        {t("discard.text")}
      </ConfirmationModal>
      <MainHeader>
        <Title>{cfg.name}</Title>
        <MainHeaderButtonsWrapper>
          <div className={classes.header}>
            <Chip
              size="small"
              label={t(`live.${live}`)}
              color={live === "active" ? "primary" : "default"}
              data-testid="agent-live"
            />
            {build.hasDraft && live !== "draft" && (
              <>
                <Chip size="small" label={t("live.unpublished")} />
                <Button
                  size="small"
                  onClick={() => setDiscard(true)}
                  disabled={!!running}
                  data-testid="discard"
                >
                  {t("discard.button")}
                </Button>
              </>
            )}
            <Button size="small" onClick={() => history.push("/ai-agents")}>
              {t("back")}
            </Button>
          </div>
        </MainHeaderButtonsWrapper>
      </MainHeader>

      <div className={classes.body}>
        <Timeline
          current={step}
          status={status}
          onSelect={goTo}
          disabled={saving}
        />
        <Paper variant="outlined" className={classes.panel}>
          <div
            className={classes.content}
            ref={content}
            data-testid={`panel-${step}`}
          >
            <div className={classes.inner}>
              {running && (
                <div className={classes.job} role="status" data-testid="job">
                  <Typography style={{ fontWeight: 600 }}>
                    {t(`jobs.${running.kind}.running`)}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="textSecondary"
                    gutterBottom
                  >
                    {running.kind === "test" && running.progress
                      ? t("jobs.progress", running.progress)
                      : t("jobs.wait")}
                  </Typography>
                  <LinearProgress
                    variant={
                      running.progress?.total ? "determinate" : "indeterminate"
                    }
                    value={
                      running.progress?.total
                        ? (running.progress.done / running.progress.total) * 100
                        : 0
                    }
                  />
                </div>
              )}
              <div
                className={running ? classes.locked : ""}
                aria-hidden={!!running}
              >
                <Typography component="h2" className={classes.stepTitle}>
                  {t(`steps.${step}`)}
                </Typography>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  style={{ marginBottom: 16 }}
                >
                  {t(`stepHints.${step}`)}
                </Typography>
                {step === "role" && <RoleStep {...props} />}
                {step === "voice" &&
                  (bp ? (
                    <VoiceStep {...props} />
                  ) : (
                    <>
                      <Typography gutterBottom>
                        {t("convert.needed")}
                      </Typography>
                      <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => goTo("script")}
                      >
                        {t("convert.go")}
                      </Button>
                    </>
                  ))}
                {step === "script" && (
                  <ScriptStep {...props} build={build} startJob={startJob} />
                )}
                {step === "knowledge" && (
                  <KnowledgeStep
                    {...props}
                    agentId={agentId}
                    onDocs={() =>
                      api
                        .get(`/ai-agents/${agentId}/builder`)
                        .then(({ data }) => setBuild(data))
                        .catch(toastError)
                    }
                  />
                )}
                {step === "actions" && <ActionsStep {...props} />}
                {step === "limits" && (
                  <LimitsStep
                    {...props}
                    queues={lists.queues}
                    connections={lists.connections}
                  />
                )}
                {step === "test" && (
                  <TestStep
                    {...props}
                    build={build}
                    queues={lists.queues}
                    agents={lists.agents}
                    isAdmin={isAdmin}
                    goTo={goTo}
                    startJob={startJob}
                    acceptImprovement={acceptImprovement}
                    publish={publish}
                    restore={restore}
                  />
                )}
              </div>
            </div>
          </div>
          <div className={classes.footer}>
            <Button
              onClick={() => goTo(STEPS[index - 1])}
              disabled={index === 0 || saving}
            >
              {t("previous")}
            </Button>
            <div style={{ display: "flex", gap: 8 }}>
              <Button
                onClick={save}
                disabled={!isDirty || saving || !!running}
                variant={index === STEPS.length - 1 ? "contained" : "text"}
                color="primary"
                data-testid="save"
              >
                {t("save")}
              </Button>
              {index < STEPS.length - 1 && (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => goTo(STEPS[index + 1])}
                  disabled={saving}
                  data-testid="next"
                >
                  {t("next")}
                </Button>
              )}
            </div>
          </div>
        </Paper>
      </div>
    </MainContainer>
  );
};

const AgentBuilder = () => {
  const { agentId } = useParams();
  return agentId === "new" ? (
    <NewAgent />
  ) : (
    <AgentEditor key={agentId} agentId={agentId} />
  );
};

export default AgentBuilder;
