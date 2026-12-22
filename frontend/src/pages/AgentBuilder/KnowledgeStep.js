import React, { useCallback, useEffect, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import {
  Button,
  FormControlLabel,
  IconButton,
  Paper,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import ListField from "./ListField";
import { m, t } from "./shared";

const useStyles = makeStyles(theme => ({
  title: { fontWeight: 600 },
  section: { marginBottom: theme.spacing(3.5) },
  card: { padding: theme.spacing(1.5), marginTop: theme.spacing(1) },
  pending: { borderColor: theme.palette.warning.main },
  row: { display: "flex", alignItems: "flex-start", gap: theme.spacing(0.5) },
  doc: { display: "flex", alignItems: "center", gap: theme.spacing(1) }
}));

/** Pares editáveis: pergunta e resposta, resistência e condução. */
const Pairs = ({ items, onChange, keys, labels, add, testid, markEmpty }) => {
  const classes = useStyles();
  const [a, b] = keys;
  const set = (i, data) =>
    onChange(items.map((x, k) => (k === i ? { ...x, ...data } : x)));
  return (
    <div data-testid={testid}>
      {items.map((x, i) => (
        <Paper
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          variant="outlined"
          className={`${classes.card} ${markEmpty && !x[b].trim() ? classes.pending : ""}`}
        >
          <div className={classes.row}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <TextField
                label={labels[0]}
                value={x[a]}
                onChange={e => set(i, { [a]: e.target.value })}
                margin="dense"
                fullWidth
                multiline
              />
              <TextField
                label={labels[1]}
                placeholder={markEmpty ? t("knowledge.unanswered") : ""}
                value={x[b]}
                onChange={e => set(i, { [b]: e.target.value })}
                margin="dense"
                fullWidth
                multiline
                InputLabelProps={{ shrink: true }}
                inputProps={{ "data-testid": `${testid}-answer-${i}` }}
              />
            </div>
            <IconButton
              size="small"
              onClick={() => onChange(items.filter((_, k) => k !== i))}
              aria-label={t("remove")}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </div>
        </Paper>
      ))}
      <Button
        size="small"
        color="primary"
        startIcon={<AddIcon />}
        onClick={() => onChange([...items, { [a]: "", [b]: "" }])}
        style={{ marginTop: 8 }}
      >
        {add}
      </Button>
    </div>
  );
};

const Docs = ({ agentId, onChanged }) => {
  const classes = useStyles();
  const [docs, setDocs] = useState([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(
    () =>
      api
        .get(`/ai-agents/${agentId}/knowledge`)
        .then(({ data }) => setDocs(Array.isArray(data) ? data : []))
        .catch(toastError),
    [agentId]
  );
  useEffect(() => {
    load();
  }, [load]);

  const act = async fn => {
    setBusy(true);
    try {
      await fn();
      await load();
      onChanged();
    } catch (err) {
      toastError(err);
    }
    setBusy(false);
  };
  const upload = e => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    const fd = new FormData();
    files.forEach(f => fd.append("file", f));
    act(() =>
      api.post(`/ai-agents/${agentId}/knowledge`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      })
    );
  };

  return (
    <>
      {docs.map(d => (
        <Paper
          key={d.id}
          variant="outlined"
          className={`${classes.card} ${classes.doc}`}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" style={{ fontWeight: 600 }}>
              {d.title}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {d.chunkCount} {m("knowledgeChunks")} · {d.charCount}{" "}
              {m("knowledgeChars")}
            </Typography>
          </div>
          <IconButton
            size="small"
            disabled={busy}
            onClick={() =>
              act(() => api.delete(`/ai-agents/${agentId}/knowledge/${d.id}`))
            }
            aria-label={t("remove")}
          >
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Paper>
      ))}
      <input
        id="agent-docs"
        type="file"
        accept=".txt,.md,.markdown,.csv"
        multiple
        style={{ display: "none" }}
        onChange={upload}
      />
      <label htmlFor="agent-docs">
        <Button
          size="small"
          color="primary"
          component="span"
          startIcon={<AddIcon />}
          disabled={busy}
          style={{ marginTop: 8 }}
        >
          {busy ? m("knowledgeUploading") : m("knowledgeUpload")}
        </Button>
      </label>
    </>
  );
};

const Campaigns = ({ items, onChange }) => {
  const classes = useStyles();
  const set = (i, data) =>
    onChange(items.map((x, k) => (k === i ? { ...x, ...data } : x)));
  return (
    <>
      {items.map((c, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <Paper key={i} variant="outlined" className={classes.card}>
          <div className={classes.row} style={{ alignItems: "center" }}>
            <FormControlLabel
              style={{ flex: 1 }}
              control={
                <Switch
                  color="primary"
                  checked={c.ativo !== false}
                  onChange={e => set(i, { ativo: e.target.checked })}
                />
              }
              label={m("campaignActive")}
            />
            <IconButton
              size="small"
              onClick={() => onChange(items.filter((_, k) => k !== i))}
              aria-label={t("remove")}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </div>
          {[
            ["titulo", "campaignTitle"],
            ["descricao", "campaignDesc"],
            ["validade", "campaignValidity"]
          ].map(([k, label]) => (
            <TextField
              key={k}
              label={m(label)}
              value={c[k] || ""}
              onChange={e => set(i, { [k]: e.target.value })}
              margin="dense"
              fullWidth
              multiline={k === "descricao"}
            />
          ))}
        </Paper>
      ))}
      <Button
        size="small"
        color="primary"
        startIcon={<AddIcon />}
        onClick={() =>
          onChange([
            ...items,
            { titulo: "", descricao: "", validade: "", ativo: true }
          ])
        }
        style={{ marginTop: 8 }}
      >
        {m("addCampaign")}
      </Button>
    </>
  );
};

const KnowledgeStep = ({ agentId, bp, setBp, cfg, setCfg, onDocs }) => {
  const classes = useStyles();
  const section = (title, hint, body) => (
    <div className={classes.section}>
      <Typography className={classes.title}>{title}</Typography>
      <Typography variant="body2" color="textSecondary">
        {hint}
      </Typography>
      {body}
    </div>
  );
  return (
    <>
      {bp &&
        section(
          t("knowledge.questions"),
          t("knowledge.questionsHint"),
          <Pairs
            items={bp.questions}
            onChange={questions => setBp({ questions })}
            keys={["q", "answer"]}
            labels={[t("knowledge.question"), t("knowledge.answer")]}
            add={t("knowledge.addQuestion")}
            testid="questions"
            markEmpty
          />
        )}
      {bp && (
        <ListField
          title={t("knowledge.rules")}
          hint={t("knowledge.rulesHint")}
          items={bp.rules}
          onChange={rules => setBp({ rules })}
          placeholder={t("knowledge.rulesExample")}
          testid="rules"
        />
      )}
      {bp &&
        section(
          t("knowledge.objections"),
          t("knowledge.objectionsHint"),
          <Pairs
            items={bp.objections}
            onChange={objections => setBp({ objections })}
            keys={["says", "answer"]}
            labels={[t("knowledge.says"), t("knowledge.conduct")]}
            add={t("knowledge.addObjection")}
            testid="objections"
          />
        )}
      {section(
        m("knowledgeTitle"),
        m("knowledgeHint"),
        <Docs agentId={agentId} onChanged={onDocs} />
      )}
      {section(
        m("campaignsTitle"),
        t("knowledge.campaignsHint"),
        <Campaigns
          items={cfg.campaigns}
          onChange={campaigns => setCfg({ campaigns })}
        />
      )}
      {bp?.extra && (
        <TextField
          label={t("knowledge.extra")}
          helperText={t("knowledge.extraHint")}
          value={bp.extra}
          onChange={e => setBp({ extra: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          multiline
          minRows={3}
        />
      )}
    </>
  );
};

export default KnowledgeStep;
