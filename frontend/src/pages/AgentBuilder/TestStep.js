import React, { useState } from "react";
import clsx from "clsx";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Button,
  ButtonBase,
  Checkbox,
  Chip,
  Collapse,
  MenuItem,
  Paper,
  TextField,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import ConfirmationModal from "../../components/ConfirmationModal";
import { grade, t, usd } from "./shared";

const useStyles = makeStyles(theme => ({
  section: { marginBottom: theme.spacing(4) },
  title: { fontWeight: 600, fontSize: 17, marginBottom: 4 },
  todo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing(1),
    padding: theme.spacing(0.75, 0),
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  verdict: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: theme.spacing(1, 2.5),
    padding: theme.spacing(2),
    margin: theme.spacing(1.5, 0),
    borderRadius: 12,
    backgroundColor: theme.palette.action.hover
  },
  good: { backgroundColor: alpha(theme.palette.success.main, 0.12) },
  bad: { backgroundColor: alpha(theme.palette.error.main, 0.1) },
  score: { fontSize: 34, fontWeight: 700, lineHeight: 1 },
  buttons: { display: "flex", flexWrap: "wrap", gap: theme.spacing(1) },
  result: { marginTop: theme.spacing(1), overflow: "hidden" },
  resultHead: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: theme.spacing(1.5),
    padding: theme.spacing(1.25, 1.5),
    textAlign: "left",
    "&.Mui-focusVisible": {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: -2
    }
  },
  resultScore: {
    width: 44,
    flex: "none",
    padding: theme.spacing(0.5, 0),
    borderRadius: 8,
    textAlign: "center",
    fontWeight: 700,
    fontSize: 14,
    color: theme.palette.success.main,
    backgroundColor: alpha(theme.palette.success.main, 0.13)
  },
  resultBad: {
    color: theme.palette.error.main,
    backgroundColor: alpha(theme.palette.error.main, 0.12)
  },
  resultBody: { padding: theme.spacing(0, 1.5, 2) },
  scores: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(0.25, 2),
    margin: theme.spacing(1, 0)
  },
  problem: {
    margin: theme.spacing(1, 0),
    padding: theme.spacing(1, 1.5),
    borderRadius: 8,
    backgroundColor: alpha(theme.palette.error.main, 0.07)
  },
  chat: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    marginTop: theme.spacing(1.5)
  },
  bubble: {
    maxWidth: "82%",
    padding: theme.spacing(0.75, 1.5),
    borderRadius: 12,
    fontSize: 14,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere"
  },
  customer: {
    alignSelf: "flex-start",
    border: `1px solid ${theme.palette.divider}`
  },
  agent: {
    alignSelf: "flex-end",
    backgroundColor: alpha(theme.palette.primary.main, 0.12)
  },
  tool: {
    alignSelf: "center",
    fontSize: 12,
    color: theme.palette.text.secondary
  },
  change: {
    padding: theme.spacing(1.25, 0),
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  before: {
    color: theme.palette.text.secondary,
    textDecoration: "line-through",
    whiteSpace: "pre-wrap"
  },
  after: { whiteSpace: "pre-wrap" },
  prompt: {
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    fontFamily: "inherit",
    fontSize: 13,
    lineHeight: 1.5,
    margin: 0,
    padding: theme.spacing(1.5),
    maxHeight: 420,
    overflowY: "auto",
    borderRadius: 8,
    backgroundColor: theme.palette.action.hover
  },
  compare: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: theme.spacing(2),
    [theme.breakpoints.down("sm")]: { gridTemplateColumns: "1fr" }
  },
  version: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing(1),
    padding: theme.spacing(1, 0),
    borderBottom: `1px solid ${theme.palette.divider}`
  }
}));

const Result = ({ r }) => {
  const classes = useStyles();
  const [open, setOpen] = useState(false);
  return (
    <Paper
      variant="outlined"
      className={classes.result}
      data-testid={`result-${r.key}`}
    >
      <ButtonBase
        className={classes.resultHead}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        <span
          className={clsx(classes.resultScore, !r.passed && classes.resultBad)}
        >
          {grade(r.score)}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="span"
            display="block"
            style={{ fontWeight: 600 }}
          >
            {r.key === "custom" ? r.name : t(`test.situations.${r.key}`)}
          </Typography>
          <Typography
            component="span"
            display="block"
            variant="body2"
            color={r.severe ? "error" : "textSecondary"}
          >
            {r.severe ? t("test.severe", { text: r.severe }) : r.summary}
          </Typography>
        </span>
        <ExpandMoreIcon
          color="action"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        />
      </ButtonBase>
      <Collapse in={open} unmountOnExit>
        <div className={classes.resultBody}>
          {r.key !== "custom" && (
            <Typography variant="body2" color="textSecondary">
              {r.name}. {r.profile}
            </Typography>
          )}
          <div className={classes.scores}>
            {["facts", "rules", "script", "handoff", "talk"].map(k => (
              <Typography key={k} variant="body2">
                {t(`test.criteria.${k}`)}: <b>{grade(r.scores[k])}</b>
              </Typography>
            ))}
          </div>
          {r.problems.map(p => (
            <div key={p.excerpt + p.problem} className={classes.problem}>
              {p.excerpt && (
                <Typography variant="body2" style={{ fontStyle: "italic" }}>
                  “{p.excerpt}”
                </Typography>
              )}
              <Typography variant="body2">{p.problem}</Typography>
            </div>
          ))}
          <div className={classes.chat}>
            {r.transcript.map((l, i) => (
              <div
                // eslint-disable-next-line react/no-array-index-key
                key={i}
                className={clsx(
                  l.who === "tool" ? classes.tool : classes.bubble,
                  classes[l.who]
                )}
              >
                {l.who === "tool" ? t("test.used", { tool: l.tool }) : l.text}
              </div>
            ))}
          </div>
        </div>
      </Collapse>
    </Paper>
  );
};

const TestStep = ({
  build,
  bp,
  setBp,
  cfg,
  setCfg,
  queues,
  agents,
  isAdmin,
  hasApiKey,
  goTo,
  startJob,
  acceptImprovement,
  publish,
  restore
}) => {
  const classes = useStyles();
  const [confirm, setConfirm] = useState(null); // { title, text, run }
  const [showPrompt, setShowPrompt] = useState(false);
  const { test, approval, improve, checks, versions } = build;
  const blocked = checks.some(c => c.level === "block");
  const results = test?.result?.results || [];
  const cases = bp?.cases || [];
  const setCase = (i, data) =>
    setBp({ cases: cases.map((c, k) => (k === i ? { ...c, ...data } : c)) });

  // filas que hoje são atendidas por outro agente
  const taken = queues
    .filter(
      q =>
        cfg.queueIds.includes(q.id) && q.aiAgentId && q.aiAgentId !== build.id
    )
    .map(q =>
      t("publish.takes", {
        queue: q.name,
        agent: agents.find(a => a.id === q.aiAgentId)?.name || "?"
      })
    );
  const canPublish = bp && !blocked && (build.hasDraft || !build.published);
  const doPublish = activate => {
    if (approval === "approved") publish({ activate });
    else
      setConfirm({
        title: t("publish.forceTitle"),
        text: t("publish.forceText"),
        run: () => publish({ activate, force: true })
      });
  };
  const publishButtons = (approval === "approved" || isAdmin) && canPublish;

  return (
    <>
      <ConfirmationModal
        title={confirm?.title || ""}
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm.run()}
      >
        {confirm?.text || ""}
      </ConfirmationModal>

      {checks.length > 0 && (
        <div className={classes.section} data-testid="checks">
          <Typography className={classes.title}>{t("checks.title")}</Typography>
          {checks.map(c => (
            <div key={c.key} className={classes.todo}>
              <Typography variant="body2">
                {t(`checks.${c.key}`, { n: c.count })}
                {c.level === "block" && (
                  <Chip
                    size="small"
                    label={t("checks.required")}
                    style={{ marginLeft: 8 }}
                  />
                )}
              </Typography>
              <Button size="small" color="primary" onClick={() => goTo(c.step)}>
                {t("checks.fix")}
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className={classes.section}>
        <Typography className={classes.title}>{t("test.title")}</Typography>
        <Typography variant="body2" color="textSecondary">
          {t("test.hint")}
        </Typography>
        {test && (
          <div
            className={clsx(
              classes.verdict,
              approval === "approved" && classes.good,
              approval === "failed" && classes.bad
            )}
            data-testid="verdict"
            data-state={approval}
          >
            <span className={classes.score}>{grade(test.score)}</span>
            <div style={{ flex: "1 1 220px" }}>
              <Typography style={{ fontWeight: 600 }}>
                {t(`test.approval.${approval}`)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {t("test.meta", {
                  ok: results.filter(r => r.passed).length,
                  total: results.length,
                  min: build.passScore,
                  cost: usd(test.costUsd)
                })}
              </Typography>
            </div>
          </div>
        )}
        <div className={classes.buttons} style={{ marginTop: 12 }}>
          <Button
            variant={approval === "approved" ? "outlined" : "contained"}
            color="primary"
            onClick={() => startJob("test")}
            disabled={!hasApiKey || blocked}
            data-testid="run-test"
          >
            {t(test ? "test.again" : "test.run")}
          </Button>
          {test && (
            <Button
              onClick={() => startJob("test", { newCustomers: true })}
              disabled={!hasApiKey || blocked}
            >
              {t("test.newCustomers")}
            </Button>
          )}
          {bp &&
            approval === "failed" &&
            !improve &&
            results.some(r => r.problems.length || r.severe) && (
              <Button
                variant="outlined"
                color="primary"
                onClick={() => startJob("improve")}
                data-testid="improve"
              >
                {t("improve.ask")}
              </Button>
            )}
        </div>
        {!hasApiKey && (
          <Typography variant="body2" color="error" style={{ marginTop: 8 }}>
            {t("test.noKey")}
          </Typography>
        )}

        {improve && approval !== "changed" && (
          <Paper
            variant="outlined"
            style={{ padding: 16, marginTop: 16 }}
            data-testid="improvement"
          >
            <Typography style={{ fontWeight: 600 }}>
              {t("improve.title")}
            </Typography>
            <ul style={{ margin: "4px 0 8px", paddingLeft: 20 }}>
              {improve.result.summary.map(s => (
                <Typography key={s} component="li" variant="body2">
                  {s}
                </Typography>
              ))}
            </ul>
            {improve.result.changes.map((c, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <div key={i} className={classes.change}>
                <Typography variant="caption" color="textSecondary">
                  {t(`sections.${c.section}`)}
                  {c.section === "stages" && c.item !== "order"
                    ? `: ${c.item}`
                    : ""}
                </Typography>
                {c.before && (
                  <Typography variant="body2" className={classes.before}>
                    {c.before}
                  </Typography>
                )}
                {c.after && (
                  <Typography variant="body2" className={classes.after}>
                    {c.after}
                  </Typography>
                )}
              </div>
            ))}
            <Button
              variant="contained"
              color="primary"
              onClick={acceptImprovement}
              style={{ marginTop: 12 }}
              data-testid="accept"
            >
              {t("improve.accept")}
            </Button>
          </Paper>
        )}
        {results.map((r, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <Result key={`${r.key}${i}`} r={r} />
        ))}
      </div>

      {bp && (
        <div className={classes.section}>
          <Typography className={classes.title}>
            {t("cases.heading")}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {t("cases.hint")}
          </Typography>
          {cases.map((c, i) => (
            <Paper
              // eslint-disable-next-line react/no-array-index-key
              key={i}
              variant="outlined"
              style={{ padding: 12, marginTop: 8 }}
            >
              {["title", "customer", "expected"].map(k => (
                <TextField
                  key={k}
                  label={t(`cases.${k}`)}
                  value={c[k]}
                  onChange={e => setCase(i, { [k]: e.target.value })}
                  margin="dense"
                  fullWidth
                  multiline={k !== "title"}
                />
              ))}
              <Button
                size="small"
                startIcon={<DeleteOutlineIcon />}
                onClick={() =>
                  setBp({ cases: cases.filter((_, k) => k !== i) })
                }
              >
                {t("remove")}
              </Button>
            </Paper>
          ))}
          {cases.length < 4 && (
            <Button
              size="small"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() =>
                setBp({
                  cases: [...cases, { title: "", customer: "", expected: "" }]
                })
              }
              style={{ marginTop: 8 }}
              data-testid="case-add"
            >
              {t("cases.add")}
            </Button>
          )}
        </div>
      )}

      <div className={classes.section}>
        <Typography className={classes.title}>{t("publish.title")}</Typography>
        <TextField
          select
          label={t("publish.queues")}
          helperText={t("publish.queuesHint")}
          value={cfg.queueIds}
          onChange={e => setCfg({ queueIds: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          SelectProps={{
            multiple: true,
            renderValue: ids =>
              queues
                .filter(q => ids.includes(q.id))
                .map(q => q.name)
                .join(", ")
          }}
          data-testid="agent-queues"
        >
          {queues.map(q => (
            <MenuItem key={q.id} value={q.id}>
              <Checkbox color="primary" checked={cfg.queueIds.includes(q.id)} />
              {q.name}
            </MenuItem>
          ))}
        </TextField>
        {taken.map(x => (
          <Typography key={x} variant="body2" style={{ marginTop: 4 }}>
            {x}
          </Typography>
        ))}
        {bp && (
          <Typography
            variant="body2"
            color="textSecondary"
            style={{ margin: "12px 0" }}
          >
            {canPublish
              ? t(
                  approval === "approved"
                    ? "publish.ready"
                    : isAdmin
                      ? "publish.notReadyAdmin"
                      : "publish.notReady"
                )
              : blocked
                ? t("publish.incomplete")
                : t("publish.nothing")}
          </Typography>
        )}
        <div className={classes.buttons}>
          {publishButtons && !build.isActive && (
            <Button
              variant={approval === "approved" ? "contained" : "outlined"}
              color={approval === "approved" ? "primary" : "default"}
              onClick={() => doPublish(true)}
              disabled={!hasApiKey}
              data-testid="publish-activate"
            >
              {t(
                approval === "approved"
                  ? "publish.activate"
                  : "publish.activateAnyway"
              )}
            </Button>
          )}
          {publishButtons && (
            <Button
              variant={
                build.isActive && approval === "approved"
                  ? "contained"
                  : "outlined"
              }
              color={
                build.isActive && approval === "approved"
                  ? "primary"
                  : "default"
              }
              onClick={() => doPublish(false)}
              data-testid="publish"
            >
              {t(
                build.isActive
                  ? approval === "approved"
                    ? "publish.update"
                    : "publish.updateAnyway"
                  : "publish.only"
              )}
            </Button>
          )}
        </div>
      </div>

      <div className={classes.section}>
        <Button
          onClick={() => setShowPrompt(v => !v)}
          endIcon={
            <ExpandMoreIcon
              style={{ transform: showPrompt ? "rotate(180deg)" : "none" }}
            />
          }
          aria-expanded={showPrompt}
          data-testid="show-prompt"
        >
          {t("prompt.show")}
        </Button>
        <Collapse in={showPrompt} unmountOnExit>
          {build.livePrompt && build.livePrompt !== build.prompt ? (
            <div className={classes.compare}>
              {[
                ["live", build.livePrompt],
                ["next", build.prompt]
              ].map(([k, text]) => (
                <div key={k}>
                  <Typography
                    variant="body2"
                    style={{ fontWeight: 600 }}
                    gutterBottom
                  >
                    {t(`prompt.${k}`)}
                  </Typography>
                  <pre className={classes.prompt}>{text}</pre>
                </div>
              ))}
            </div>
          ) : (
            <pre className={classes.prompt}>{build.prompt}</pre>
          )}
        </Collapse>
      </div>

      {versions.length > 0 && (
        <div data-testid="versions">
          <Typography className={classes.title}>
            {t("versions.title")}
          </Typography>
          {versions.map((v, i) => (
            <div key={v.id} className={classes.version}>
              <Typography variant="body2">
                <b>{t("versions.n", { n: v.number })}</b>{" "}
                {[
                  new Date(v.createdAt).toLocaleString("pt-BR", {
                    dateStyle: "short",
                    timeStyle: "short"
                  }),
                  v.by,
                  v.text
                    ? t("versions.text")
                    : v.forced
                      ? t("versions.forced")
                      : v.score !== null &&
                        t("versions.score", { n: grade(v.score) })
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Typography>
              {i === 0 ? (
                <Chip size="small" label={t("versions.live")} />
              ) : (
                <Button
                  size="small"
                  onClick={() =>
                    setConfirm({
                      title: t("versions.restoreTitle", { n: v.number }),
                      text: t("versions.restoreText"),
                      run: () => restore(v.number)
                    })
                  }
                >
                  {t("versions.restore")}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default TestStep;
