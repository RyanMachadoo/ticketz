import React, { useCallback, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * CRM no atendimento humano (22/12/2026): filas em que a IA lê as conversas
 * atendidas por pessoas, agente padrão e o que ela registrou.
 */

const t = (k, o) =>
  i18n.t(`aiControl.watch.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

const STATUS_COLOR = { done: "#2E7D32", nothing: "#607D8B", failed: "#C62828" };
const ACTION_ICON = { done: "✓", approval: "⏳", error: "✗" };

const fmt = d =>
  new Date(d).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  });

const RunsDialog = ({ open, onClose }) => {
  const history = useHistory();
  const [status, setStatus] = useState("");
  const [data, setData] = useState({ runs: [], hasMore: false });
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async before => {
      setLoading(true);
      try {
        const { data: d } = await api.get("/ai-control/watch-runs", {
          params: { status: status || undefined, before }
        });
        setData(prev => ({
          runs: before ? [...prev.runs, ...d.runs] : d.runs,
          hasMore: d.hasMore
        }));
      } catch (err) {
        toastError(err);
      } finally {
        setLoading(false);
      }
    },
    [status]
  );

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      data-testid="watch-runs"
    >
      <DialogTitle>{t("runsTitle")}</DialogTitle>
      <DialogContent dividers>
        <Box mb={1}>
          {["", "done", "nothing", "failed"].map(s => (
            <Chip
              key={s || "all"}
              size="small"
              clickable
              label={t(`filter.${s || "all"}`)}
              color={status === s ? "primary" : "default"}
              onClick={() => setStatus(s)}
              style={{ marginRight: 6 }}
              data-testid={`watch-filter-${s || "all"}`}
            />
          ))}
        </Box>
        {!data.runs.length && !loading && (
          <Typography color="textSecondary">{t("empty")}</Typography>
        )}
        {data.runs.map(r => (
          <Box
            key={r.id}
            py={1}
            borderBottom="1px solid rgba(128,128,128,0.25)"
            data-testid="watch-run"
          >
            <Box display="flex" alignItems="center" flexWrap="wrap">
              <Typography variant="subtitle2" style={{ marginRight: 8 }}>
                {r.contact}
              </Typography>
              <Typography
                variant="caption"
                style={{ color: STATUS_COLOR[r.status], fontWeight: 600 }}
              >
                {t(`runStatus.${r.status}`)}
              </Typography>
              <Box flex={1} />
              {r.ticketUuid && (
                <Button
                  size="small"
                  color="primary"
                  onClick={() => history.push(`/tickets/${r.ticketUuid}`)}
                >
                  {t("openChat")}
                </Button>
              )}
            </Box>
            <Typography variant="caption" color="textSecondary" component="div">
              {[
                fmt(r.at),
                t(`trigger.${r.trigger}`),
                r.queue,
                r.attendant,
                r.agent && `🤖 ${r.agent}`
              ]
                .filter(Boolean)
                .join(" · ")}
            </Typography>
            <Typography variant="body2">{r.summary}</Typography>
            {r.actions.map((a, i) => (
              <Typography
                key={i}
                variant="body2"
                color="textSecondary"
                style={{ paddingLeft: 8 }}
              >
                {ACTION_ICON[a.status]} {a.text}
                {a.status === "approval" && ` (${t("waitingApproval")})`}
                {a.status === "error" && ` — ${a.result}`}
              </Typography>
            ))}
          </Box>
        ))}
        {data.hasMore && (
          <Box textAlign="center" mt={1}>
            <Button
              size="small"
              disabled={loading}
              onClick={() => load(data.runs[data.runs.length - 1].id)}
            >
              {t("loadMore")}
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("close")}</Button>
      </DialogActions>
    </Dialog>
  );
};

const HumanCrmConfig = ({ watch, queues, agents, busy, onSave }) => {
  const [runsOpen, setRunsOpen] = useState(false);
  // A seleção só é salva ao fechar a lista, para não gravar a cada clique.
  const saved = watch.queues.map(q => q.id);
  const [selected, setSelected] = useState(saved);
  const savedKey = saved.join(",");

  useEffect(() => {
    setSelected(savedKey ? savedKey.split(",").map(Number) : []);
  }, [savedKey]);

  const commit = () => {
    if ([...selected].sort().join() !== [...saved].sort().join())
      onSave({ queueIds: selected });
  };

  return (
    <Box mt={1}>
      <FormControl variant="outlined" size="small" fullWidth margin="dense">
        <InputLabel shrink>{t("queues")}</InputLabel>
        <Select
          multiple
          displayEmpty
          notched
          label={t("queues")}
          value={selected}
          disabled={busy}
          onChange={e => setSelected(e.target.value)}
          onClose={commit}
          renderValue={ids =>
            queues
              .filter(q => ids.includes(q.id))
              .map(q => q.name)
              .join(", ") || t("noQueue")
          }
          MenuProps={{ getContentAnchorEl: null }}
          data-testid="watch-queues"
        >
          {queues.map(q => (
            <MenuItem key={q.id} value={q.id} dense>
              <Checkbox
                size="small"
                color="primary"
                checked={selected.includes(q.id)}
              />
              <ListItemText primary={q.name} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl variant="outlined" size="small" fullWidth margin="dense">
        <InputLabel shrink>{t("agent")}</InputLabel>
        <Select
          displayEmpty
          notched
          label={t("agent")}
          value={agents.some(a => a.id === watch.agentId) ? watch.agentId : ""}
          disabled={busy}
          onChange={e => onSave({ agentId: e.target.value || null })}
          data-testid="watch-agent"
        >
          <MenuItem value="">
            <em>{t("noAgent")}</em>
          </MenuItem>
          {agents.map(a => (
            <MenuItem key={a.id} value={a.id}>
              {a.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Typography variant="caption" color="textSecondary" component="div">
        {t("agentHint")}
      </Typography>
      <Box textAlign="right" mt={1}>
        <Button
          size="small"
          onClick={() => setRunsOpen(true)}
          data-testid="watch-open-runs"
        >
          {t("openRuns")}
        </Button>
      </Box>
      <RunsDialog open={runsOpen} onClose={() => setRunsOpen(false)} />
    </Box>
  );
};

export default HumanCrmConfig;
