import React, { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, { Background, Controls, ReactFlowProvider } from "reactflow";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from "@material-ui/core";
import RefreshIcon from "@material-ui/icons/Refresh";
import { toast } from "react-toastify";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import FlowNodeView, { FlowEditorContext } from "./FlowNodeView";
import { NODE_DEFS, nodeLabel } from "./nodeCatalog";

export const RUN_COLORS = {
  running: "#1565C0",
  waiting: "#EF6C00",
  completed: "#2E7D32",
  failed: "#C62828",
  cancelled: "#78909C"
};

const LOG_COLORS = {
  ok: "#2E7D32",
  error: "#C62828",
  waiting: "#EF6C00",
  skipped: "#90A4AE"
};

const nodeTypes = Object.keys(NODE_DEFS).reduce(
  (acc, k) => ({ ...acc, [k]: FlowNodeView }),
  {}
);

const fmt = v => (v ? new Date(v).toLocaleString("pt-BR") : "-");

export const RunStatusChip = ({ status }) => (
  <Chip
    size="small"
    label={i18n.t(`flows.runs.status.${status}`)}
    style={{ background: RUN_COLORS[status] || "#90A4AE", color: "#fff" }}
  />
);

/** Detalhe de uma execução: caminho destacado no desenho + linha do tempo. */
export const RunDetailDialog = ({
  runId,
  open,
  onClose,
  lists,
  isAdmin,
  onChanged
}) => {
  const [detail, setDetail] = useState(null);

  const load = useCallback(async () => {
    if (!runId) return;
    try {
      const { data } = await api.get(`/flows/runs/${runId}`);
      setDetail(data);
    } catch (err) {
      toastError(err);
    }
  }, [runId]);

  useEffect(() => {
    if (open) {
      setDetail(null);
      load();
    }
  }, [open, load]);

  const highlight = useMemo(() => {
    const h = {};
    (detail?.logs || []).forEach(l => {
      if (l.nodeId) h[l.nodeId] = l.status;
    });
    (detail?.pending || []).forEach(p => {
      h[p.nodeId] = "waiting";
    });
    return h;
  }, [detail]);

  const ctx = useMemo(
    () => ({ lists, issues: {}, highlight }),
    [lists, highlight]
  );

  const handleCancel = async () => {
    try {
      await api.post(`/flows/runs/${runId}/cancel`);
      toast.success(i18n.t("flows.toasts.runCancelled"));
      load();
      if (onChanged) onChanged();
    } catch (err) {
      toastError(err);
    }
  };

  const run = detail?.run;
  const graph = detail?.graph || { nodes: [], edges: [] };
  const nodeName = id => {
    const n = graph.nodes.find(x => x.id === id);
    return n ? n.data?.label || nodeLabel(n.type) : id;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        {i18n.t("flows.runs.detail")} #{runId}{" "}
        {run && <RunStatusChip status={run.status} />}
        {run?.isTest && (
          <Chip
            size="small"
            style={{ marginLeft: 6 }}
            label={i18n.t("flows.runs.test")}
          />
        )}
      </DialogTitle>
      <DialogContent dividers>
        {!detail ? (
          <Box p={4} textAlign="center">
            <CircularProgress />
          </Box>
        ) : (
          <Box style={{ display: "flex", gap: 12, minHeight: 460 }}>
            <Paper variant="outlined" style={{ flex: 3, height: 480 }}>
              <ReactFlowProvider>
                <FlowEditorContext.Provider value={ctx}>
                  <ReactFlow
                    nodes={graph.nodes.map(n => ({
                      ...n,
                      draggable: false,
                      connectable: false
                    }))}
                    edges={graph.edges.map(e => ({
                      ...e,
                      type: "smoothstep",
                      animated:
                        highlight[e.source] &&
                        highlight[e.target] === "waiting",
                      style:
                        highlight[e.source] && highlight[e.target]
                          ? { stroke: "#2E7D32", strokeWidth: 2 }
                          : undefined
                    }))}
                    nodeTypes={nodeTypes}
                    nodesDraggable={false}
                    nodesConnectable={false}
                    elementsSelectable={false}
                    fitView
                    proOptions={{ hideAttribution: true }}
                  >
                    <Background gap={16} />
                    <Controls showInteractive={false} />
                  </ReactFlow>
                </FlowEditorContext.Provider>
              </ReactFlowProvider>
            </Paper>
            <Box style={{ flex: 2, maxHeight: 480, overflowY: "auto" }}>
              <Typography variant="body2">
                <b>{i18n.t("flows.runs.contact")}:</b>{" "}
                {run.contact
                  ? `${run.contact.name} (${run.contact.number})`
                  : "-"}
              </Typography>
              <Typography variant="body2">
                <b>{i18n.t("flows.runs.reference")}:</b> {run.reference || "-"}
              </Typography>
              <Typography variant="body2">
                <b>{i18n.t("flows.runs.started")}:</b> {fmt(run.createdAt)}
              </Typography>
              {run.finishedAt && (
                <Typography variant="body2">
                  <b>{i18n.t("flows.runs.finished")}:</b> {fmt(run.finishedAt)}
                </Typography>
              )}
              {run.lastError && (
                <Typography variant="body2" style={{ color: "#C62828" }}>
                  <b>{i18n.t("flows.runs.error")}:</b> {run.lastError}
                </Typography>
              )}
              {(detail.pending || []).length > 0 && (
                <Box mt={1}>
                  <Typography variant="subtitle2">
                    {i18n.t("flows.runs.next")}
                  </Typography>
                  {detail.pending.map(p => (
                    <Typography key={p.id} variant="caption" display="block">
                      {fmt(p.runAt)} · {nodeName(p.nodeId)}
                      {p.kind === "timeout"
                        ? ` (${i18n.t("flows.outputs.timeout")})`
                        : ""}
                    </Typography>
                  ))}
                </Box>
              )}
              <Typography variant="subtitle2" style={{ marginTop: 8 }}>
                {i18n.t("flows.runs.timeline")}
              </Typography>
              {(detail.logs || []).map(l => (
                <Box
                  key={l.id}
                  style={{
                    borderLeft: `3px solid ${LOG_COLORS[l.status] || "#90A4AE"}`,
                    padding: "2px 8px",
                    margin: "4px 0"
                  }}
                >
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {fmt(l.createdAt)} · {nodeName(l.nodeId)}
                  </Typography>
                  <Typography
                    variant="body2"
                    style={{ wordBreak: "break-word" }}
                  >
                    {l.message}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <IconButton onClick={load} size="small">
          <RefreshIcon />
        </IconButton>
        {isAdmin && run && ["running", "waiting"].includes(run.status) && (
          <Button style={{ color: "#C62828" }} onClick={handleCancel}>
            {i18n.t("flows.runs.cancel")}
          </Button>
        )}
        <Button onClick={onClose}>{i18n.t("flows.buttons.close")}</Button>
      </DialogActions>
    </Dialog>
  );
};

/** Aba "Execuções" do editor. */
const FlowRunsPanel = ({
  flowId,
  lists,
  isAdmin,
  openRunId,
  onOpenRunHandled
}) => {
  const [status, setStatus] = useState("");
  const [tests, setTests] = useState(false);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ runs: [], count: 0, hasMore: false });
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/flows/${flowId}/runs`, {
        params: {
          status: status || undefined,
          tests: tests ? 1 : undefined,
          page
        }
      });
      setData(res);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  }, [flowId, status, tests, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (openRunId) {
      setTests(true);
      setSelected(openRunId);
      if (onOpenRunHandled) onOpenRunHandled();
    }
  }, [openRunId, onOpenRunHandled]);

  return (
    <Box p={2}>
      <RunDetailDialog
        open={!!selected}
        runId={selected}
        onClose={() => {
          setSelected(null);
          load();
        }}
        lists={lists}
        isAdmin={isAdmin}
        onChanged={load}
      />
      <Box
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 8
        }}
      >
        <FormControl variant="outlined" size="small" style={{ minWidth: 180 }}>
          <InputLabel>{i18n.t("flows.runs.filterStatus")}</InputLabel>
          <Select
            value={status}
            label={i18n.t("flows.runs.filterStatus")}
            onChange={e => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <MenuItem value="">{i18n.t("flows.runs.all")}</MenuItem>
            {Object.keys(RUN_COLORS).map(s => (
              <MenuItem key={s} value={s}>
                {i18n.t(`flows.runs.status.${s}`)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControlLabel
          control={
            <Switch
              color="primary"
              checked={tests}
              onChange={e => {
                setPage(1);
                setTests(e.target.checked);
              }}
            />
          }
          label={i18n.t("flows.runs.showTests")}
        />
        <Tooltip title={i18n.t("flows.runs.refresh")}>
          <IconButton size="small" onClick={load}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ marginLeft: "auto" }}
        >
          {data.count} {i18n.t("flows.runs.total")}
        </Typography>
      </Box>
      <Paper variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>{i18n.t("flows.runs.contact")}</TableCell>
              <TableCell>{i18n.t("flows.runs.reference")}</TableCell>
              <TableCell>{i18n.t("flows.runs.statusLabel")}</TableCell>
              <TableCell>{i18n.t("flows.runs.started")}</TableCell>
              <TableCell>{i18n.t("flows.runs.finished")}</TableCell>
              <TableCell>{i18n.t("flows.runs.error")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && !data.runs.length ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress size={20} />
                </TableCell>
              </TableRow>
            ) : !data.runs.length ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="textSecondary">
                    {i18n.t("flows.runs.empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              data.runs.map(r => (
                <TableRow
                  key={r.id}
                  hover
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelected(r.id)}
                >
                  <TableCell>
                    {r.id}
                    {r.isTest && (
                      <Chip
                        size="small"
                        style={{ marginLeft: 4 }}
                        label={i18n.t("flows.runs.test")}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    {r.contact
                      ? `${r.contact.name} (${r.contact.number})`
                      : "-"}
                  </TableCell>
                  <TableCell>{r.reference || "-"}</TableCell>
                  <TableCell>
                    <RunStatusChip status={r.status} />
                  </TableCell>
                  <TableCell>{fmt(r.createdAt)}</TableCell>
                  <TableCell>{fmt(r.finishedAt)}</TableCell>
                  <TableCell style={{ maxWidth: 260, color: "#C62828" }}>
                    <Typography variant="caption" noWrap display="block">
                      {r.lastError || ""}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
      <Box
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 8,
          marginTop: 8
        }}
      >
        <Button
          size="small"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          {i18n.t("flows.runs.prev")}
        </Button>
        <Button
          size="small"
          disabled={!data.hasMore}
          onClick={() => setPage(page + 1)}
        >
          {i18n.t("flows.runs.nextPage")}
        </Button>
      </Box>
    </Box>
  );
};

export default FlowRunsPanel;
