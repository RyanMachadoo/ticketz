import React, { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MarkerType,
  ReactFlowProvider
} from "reactflow";
import {
  Box,
  CircularProgress,
  IconButton,
  Paper,
  Tooltip,
  Typography
} from "@material-ui/core";
import RefreshIcon from "@material-ui/icons/Refresh";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import FlowNodeView, { FlowEditorContext } from "./FlowNodeView";
import { NODE_DEFS, nodeLabel, outputLabel } from "./nodeCatalog";
import {
  InlineBar,
  PeriodFilter,
  Section,
  StatTile,
  TilesRow,
  int,
  minutes,
  pct,
  usePeriodDefault
} from "../Metrics";

const nodeTypes = Object.keys(NODE_DEFS).reduce(
  (acc, k) => ({ ...acc, [k]: FlowNodeView }),
  {}
);
const t = (k, o) => i18n.t(`metrics.flow.${k}`, o);

/**
 * Aba "Métricas" do editor: passagem por bloco desenhada no próprio fluxo
 * (versão publicada), respostas das perguntas, entrega/leitura e erros.
 */
const FlowMetricsPanel = ({ flowId, lists }) => {
  const periodDefault = usePeriodDefault();
  const [period, setPeriod] = useState(periodDefault);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    if (!period.from || !period.to) return;
    setLoading(true);
    try {
      const { data: res } = await api.get(`/flows/${flowId}/metrics`, {
        params: { from: period.from, to: period.to }
      });
      setData(res);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  }, [flowId, period]);

  useEffect(() => {
    load();
  }, [load]);

  const ctx = useMemo(
    () => ({
      lists,
      issues: {},
      highlight: {},
      metrics: data ? data.nodes : null
    }),
    [lists, data]
  );

  const graph = data?.graph || { nodes: [], edges: [] };
  const nodes = useMemo(
    () =>
      graph.nodes.map(n => ({
        ...n,
        draggable: false,
        connectable: false,
        selected: n.id === selected
      })),
    [graph.nodes, selected]
  );
  const edges = useMemo(
    () =>
      graph.edges.map(e => {
        const count =
          data?.nodes?.[e.source]?.handles?.[e.sourceHandle || "next"];
        return {
          ...e,
          type: "smoothstep",
          markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
          label: count ? int(count) : undefined,
          labelStyle: { fontSize: 11, fontWeight: 600 },
          labelBgStyle: { fill: "#fff" },
          labelBgPadding: [4, 2],
          labelBgBorderRadius: 4
        };
      }),
    [graph.edges, data]
  );

  const s = data?.summary;
  const sel = selected && data ? data.nodes[selected] : null;
  const selNode = graph.nodes.find(n => n.id === selected);

  return (
    <Box p={1}>
      <Box
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          flexWrap: "wrap",
          marginBottom: 8
        }}
      >
        <PeriodFilter value={period} onChange={setPeriod} />
        <Tooltip title={i18n.t("metrics.refresh")}>
          <IconButton size="small" onClick={load}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
        {loading && <CircularProgress size={20} />}
        <Typography variant="caption" color="textSecondary">
          {t("hint")}
        </Typography>
      </Box>

      {s && (
        <TilesRow>
          <StatTile
            label={i18n.t("metrics.flows.tiles.started")}
            value={int(s.started)}
          />
          <StatTile
            label={i18n.t("metrics.flows.tiles.completed")}
            value={int(s.completed)}
            hint={pct(s.completionRate)}
          />
          <StatTile
            label={i18n.t("metrics.flows.tiles.failed")}
            value={int(s.failed)}
            hint={pct(s.failRate)}
          />
          <StatTile
            label={i18n.t("metrics.flows.tiles.inProgress")}
            value={int(s.inProgress)}
          />
          <StatTile
            label={i18n.t("metrics.flows.tiles.messages")}
            value={int(s.delivery.total)}
          />
          <StatTile
            label={i18n.t("metrics.flows.tiles.delivered")}
            value={pct(s.delivery.deliveredRate)}
          />
          <StatTile
            label={i18n.t("metrics.flows.tiles.read")}
            value={pct(s.delivery.readRate)}
          />
          <StatTile
            label={i18n.t("metrics.flows.tiles.failedMessages")}
            value={pct(s.delivery.failedRate)}
          />
        </TilesRow>
      )}

      <Box
        style={{
          display: "flex",
          gap: 12,
          alignItems: "stretch",
          flexWrap: "wrap"
        }}
      >
        <Paper
          variant="outlined"
          style={{ flex: "3 1 600px", height: 520, minWidth: 0 }}
          data-testid="flow-metrics-canvas"
        >
          {data && !graph.nodes.length ? (
            <Box p={3}>
              <Typography variant="body2" color="textSecondary">
                {t("noGraph")}
              </Typography>
            </Box>
          ) : (
            <ReactFlowProvider>
              <FlowEditorContext.Provider value={ctx}>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  nodeTypes={nodeTypes}
                  nodesDraggable={false}
                  nodesConnectable={false}
                  onNodeClick={(_, n) => setSelected(n.id)}
                  onPaneClick={() => setSelected(null)}
                  deleteKeyCode={null}
                  zoomOnScroll={false}
                  preventScrolling={false}
                  fitView
                  fitViewOptions={{ maxZoom: 1 }}
                  minZoom={0.2}
                  proOptions={{ hideAttribution: true }}
                >
                  <Background gap={16} />
                  <Controls showInteractive={false} />
                </ReactFlow>
              </FlowEditorContext.Provider>
            </ReactFlowProvider>
          )}
        </Paper>
        <Paper
          variant="outlined"
          style={{
            flex: "1 1 280px",
            padding: 12,
            maxHeight: 520,
            overflowY: "auto"
          }}
        >
          {!sel ? (
            <Typography variant="body2" color="textSecondary">
              {t("selectHint")}
            </Typography>
          ) : (
            <>
              <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                {selNode?.data?.label || nodeLabel(selNode?.type)}
              </Typography>
              <Typography variant="body2">
                {t("reached")}: <b>{int(sel.reached)}</b>
              </Typography>
              <Typography variant="body2">
                {t("errors")}: <b>{int(sel.errors)}</b>
              </Typography>
              <Typography variant="body2">
                {t("waitingNow")}: <b>{int(sel.waitingNow)}</b>
              </Typography>
              {Object.keys(sel.handles || {}).length > 0 && (
                <Box mt={1}>
                  <Typography variant="subtitle2">{t("outputs")}</Typography>
                  {Object.entries(sel.handles).map(([h, c]) => (
                    <Typography key={h} variant="body2">
                      {selNode ? outputLabel(selNode, h) : h}: <b>{int(c)}</b>
                    </Typography>
                  ))}
                </Box>
              )}
              {sel.delivery && sel.delivery.total > 0 && (
                <Box mt={1}>
                  <Typography variant="subtitle2">{t("delivery")}</Typography>
                  <Typography variant="body2">
                    {t("sent")}: <b>{int(sel.delivery.total)}</b>
                  </Typography>
                  <Typography variant="body2">
                    {t("delivered")}: <b>{pct(sel.delivery.deliveredRate)}</b> ·{" "}
                    {t("read")}: <b>{pct(sel.delivery.readRate)}</b> ·{" "}
                    {t("failed")}: <b>{pct(sel.delivery.failedRate)}</b>
                  </Typography>
                </Box>
              )}
              {sel.topErrors.length > 0 && (
                <Box mt={1}>
                  <Typography variant="subtitle2">{t("topErrors")}</Typography>
                  {sel.topErrors.map(e => (
                    <Typography
                      key={e.error}
                      variant="body2"
                      style={{ color: "#B71C1C", wordBreak: "break-word" }}
                    >
                      {int(e.count)}× {e.error}
                    </Typography>
                  ))}
                </Box>
              )}
            </>
          )}
        </Paper>
      </Box>

      {data && data.questions.length > 0 && (
        <Box mt={1.5}>
          {data.questions.map(q => {
            const node = graph.nodes.find(n => n.id === q.nodeId);
            const max = Math.max(1, ...q.options.map(o => o.count), q.timeout);
            return (
              <Section
                key={q.nodeId}
                title={q.label || nodeLabel(q.type)}
                subtitle={t("questionStats", {
                  asked: q.asked,
                  answered: q.answered,
                  rate: pct(q.responseRate),
                  timeout: q.timeout,
                  waiting: q.waitingNow
                })}
                actions={
                  <Typography variant="body2">
                    {t("avgResponse")}: <b>{minutes(q.avgResponseMin)}</b> ·{" "}
                    {t("medianResponse")}: <b>{minutes(q.medianResponseMin)}</b>
                  </Typography>
                }
              >
                {[
                  ...q.options,
                  {
                    handle: "timeout",
                    label: null,
                    count: q.timeout,
                    share: null
                  }
                ].map(o => {
                  const label =
                    o.label ||
                    (node
                      ? outputLabel(node, o.handle)
                      : i18n.t(`flows.outputs.${o.handle}`));
                  return (
                    <Box
                      key={o.handle}
                      data-testid={`answer-${q.nodeId}-${o.handle}`}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(120px, 1fr) 3fr 110px",
                        gap: 8,
                        alignItems: "center",
                        padding: "3px 0"
                      }}
                    >
                      <Typography variant="body2" noWrap title={label}>
                        {label}
                      </Typography>
                      <InlineBar
                        value={o.count}
                        max={max}
                        title={`${label}: ${int(o.count)}`}
                      />
                      <Typography variant="body2" align="right">
                        {int(o.count)}
                        {o.share !== null && o.share !== undefined
                          ? ` · ${pct(o.share)}`
                          : ""}
                      </Typography>
                    </Box>
                  );
                })}
                <Typography variant="caption" color="textSecondary">
                  {t("sharesHint")}
                </Typography>
              </Section>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default FlowMetricsPanel;
