import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { Prompt, useHistory, useLocation, useParams } from "react-router-dom";
import ReactFlow, {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlowProvider,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges
} from "reactflow";
import "reactflow/dist/style.css";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Switch,
  Tab,
  Tabs,
  Tooltip,
  Typography
} from "@material-ui/core";
import ArrowBackIcon from "@material-ui/icons/ArrowBack";
import SaveIcon from "@material-ui/icons/Save";
import PublishIcon from "@material-ui/icons/Publish";
import PlayCircleOutlineIcon from "@material-ui/icons/PlayCircleOutline";
import SettingsIcon from "@material-ui/icons/Settings";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";
import FlowNodeView, {
  FlowEditorContext
} from "../../components/Flows/FlowNodeView";
import NodeConfigPanel from "../../components/Flows/NodeConfigPanel";
import FlowSettingsDialog from "../../components/Flows/FlowSettingsDialog";
import FlowTestDialog from "../../components/Flows/FlowTestDialog";
import FlowRunsPanel from "../../components/Flows/FlowRunsPanel";
import FlowMetricsPanel from "../../components/Flows/FlowMetricsPanel";
import {
  CATEGORIES,
  NODE_DEFS,
  categoryColor,
  newNodeId,
  nodeLabel,
  outputsOf
} from "../../components/Flows/nodeCatalog";

const nodeTypes = Object.keys(NODE_DEFS).reduce(
  (acc, k) => ({ ...acc, [k]: FlowNodeView }),
  {}
);
const DND_TYPE = "application/x-flow-node";

const edgeView = e => ({
  ...e,
  type: "smoothstep",
  markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 }
});

const useStyles = makeStyles(theme => ({
  page: {
    flex: 1,
    height: "calc(100% - 48px)",
    display: "flex",
    flexDirection: "column",
    padding: theme.spacing(1)
  },
  header: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    padding: theme.spacing(1)
  },
  body: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    gap: 8
  },
  palette: {
    width: 210,
    overflowY: "auto",
    padding: 8,
    ...theme.scrollbarStyles
  },
  paletteItem: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 8px",
    marginBottom: 4,
    borderRadius: 4,
    border: "1px solid #E0E0E0",
    background: theme.palette.background.paper,
    cursor: "grab",
    fontSize: 13,
    "&:hover": { boxShadow: theme.shadows[2] }
  },
  paletteDisabled: { opacity: 0.4, cursor: "not-allowed" },
  canvas: { flex: 1, minWidth: 0, position: "relative" },
  side: {
    width: 340,
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  issues: {
    padding: "6px 12px",
    marginBottom: 8,
    border: "1px solid #C62828",
    background: "#FFEBEE",
    color: "#B71C1C"
  }
}));

const FlowEditorInner = () => {
  const classes = useStyles();
  const history = useHistory();
  const { flowId } = useParams();
  const { user } = useContext(AuthContext);
  const isAdmin = can(user, "flows.manage");
  const readOnly = !isAdmin;

  const wrapperRef = useRef(null);
  const [rf, setRf] = useState(null);
  const [flow, setFlow] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [issues, setIssues] = useState({ byNode: {}, general: [] });
  const [selectedId, setSelectedId] = useState(null);
  const location = useLocation();
  const [tab, setTab] = useState(() => {
    const q = new URLSearchParams(location.search).get("tab");
    return ["runs", "metrics"].includes(q) ? q : "editor";
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [openRunId, setOpenRunId] = useState(null);
  const [lists, setLists] = useState({});

  const applyFlow = useCallback(data => {
    setFlow(data);
    const graph = data.graph || { nodes: [], edges: [] };
    setNodes((graph.nodes || []).map(n => ({ ...n, data: n.data || {} })));
    setEdges((graph.edges || []).map(edgeView));
    setDirty(false);
  }, []);

  // Fluxo + listas usadas nos blocos
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get(`/flows/${flowId}`);
        if (active) applyFlow(data);
      } catch (err) {
        toastError(err);
        history.push("/flows");
        return;
      }
      const safe = p => p.then(r => r.data).catch(() => []);
      const [pipelines, users, queues, tags, whatsapps, sources, agents] =
        await Promise.all([
          safe(api.get("/crm/pipelines")),
          safe(api.get("/users/list")),
          safe(api.get("/queue")),
          safe(api.get("/tags/list")),
          safe(api.get("/whatsapp", { params: { session: 0 } })),
          // só quem edita precisa escolher estes
          isAdmin ? safe(api.get("/crm/sources")) : [],
          isAdmin ? safe(api.get("/ai-agents")) : []
        ]);
      if (active)
        setLists(l => ({
          ...l,
          pipelines,
          users,
          queues,
          tags,
          whatsapps: Array.isArray(whatsapps) ? whatsapps : [],
          sources: Array.isArray(sources) ? sources : [],
          agents: Array.isArray(agents) ? agents : agents?.records || []
        }));
    })();
    return () => {
      active = false;
    };
  }, [flowId, applyFlow, history, isAdmin]);

  // Templates aprovados da conexão oficial (a do fluxo ou a primeira)
  const templateConnId = useMemo(() => {
    const official = (lists.whatsapps || []).filter(
      w => w.channel === "whatsapp_oficial"
    );
    const chosen = official.find(w => w.id === Number(flow?.whatsappId));
    return (chosen || official[0] || {}).id || null;
  }, [lists.whatsapps, flow]);

  useEffect(() => {
    if (!templateConnId || !isAdmin) return;
    api
      .get(`/wa-api/${templateConnId}/templates`, {
        params: { onlyApproved: 1 }
      })
      .then(({ data }) =>
        setLists(l => ({ ...l, templates: Array.isArray(data) ? data : [] }))
      )
      .catch(() => setLists(l => ({ ...l, templates: [] })));
  }, [templateConnId, isAdmin]);

  // Aviso ao fechar a aba com alterações não salvas
  useEffect(() => {
    const handler = e => {
      if (!dirty) return undefined;
      e.preventDefault();
      e.returnValue = "";
      return "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const hasTrigger = nodes.some(n => NODE_DEFS[n.type]?.category === "trigger");
  const selectedNode = nodes.find(n => n.id === selectedId) || null;

  const ctx = useMemo(
    () => ({ lists, issues: issues.byNode, highlight: {} }),
    [lists, issues.byNode]
  );

  const onNodesChange = useCallback(
    changes => {
      if (readOnly) {
        setNodes(nds =>
          applyNodeChanges(
            changes.filter(c => c.type === "select" || c.type === "dimensions"),
            nds
          )
        );
        return;
      }
      if (
        changes.some(
          c => c.type === "remove" || (c.type === "position" && c.position)
        )
      )
        setDirty(true);
      setNodes(nds => applyNodeChanges(changes, nds));
      const removed = changes.filter(c => c.type === "remove").map(c => c.id);
      if (removed.length) {
        setEdges(eds =>
          eds.filter(
            e => !removed.includes(e.source) && !removed.includes(e.target)
          )
        );
        if (removed.includes(selectedId)) setSelectedId(null);
      }
    },
    [readOnly, selectedId]
  );

  const onEdgesChange = useCallback(
    changes => {
      if (readOnly) {
        setEdges(eds =>
          applyEdgeChanges(
            changes.filter(c => c.type === "select"),
            eds
          )
        );
        return;
      }
      if (changes.some(c => c.type === "remove")) setDirty(true);
      setEdges(eds => applyEdgeChanges(changes, eds));
    },
    [readOnly]
  );

  const onConnect = useCallback(
    params => {
      if (readOnly || params.source === params.target) return;
      setDirty(true);
      setEdges(eds =>
        addEdge(
          edgeView({
            ...params,
            id: `e_${params.source}_${params.sourceHandle || "next"}_${params.target}`
          }),
          eds
        )
      );
    },
    [readOnly]
  );

  const addNode = useCallback(
    (type, position) => {
      if (readOnly) return;
      const def = NODE_DEFS[type];
      if (!def) return;
      if (
        def.category === "trigger" &&
        nodes.some(n => NODE_DEFS[n.type]?.category === "trigger")
      ) {
        toast.warn(i18n.t("flows.editor.oneTrigger"));
        return;
      }
      // Clique na paleta com um bloco selecionado: o novo entra embaixo dele
      // e já ligado à primeira saída livre (como no n8n).
      const parent =
        !position && def.category !== "trigger"
          ? nodes.find(n => n.id === selectedId)
          : null;
      let pos = position;
      if (!pos && parent) {
        const siblings = edges.filter(e => e.source === parent.id).length;
        pos = {
          x: parent.position.x + siblings * 260,
          y: parent.position.y + 170
        };
      }
      if (!pos && rf && wrapperRef.current) {
        const b = wrapperRef.current.getBoundingClientRect();
        const center = rf.screenToFlowPosition({
          x: b.left + b.width / 2 - 110,
          y: b.top + b.height / 3
        });
        // evita empilhar blocos no mesmo ponto
        const taken = (x, y) =>
          nodes.some(
            n =>
              Math.abs(n.position.x - x) < 40 && Math.abs(n.position.y - y) < 40
          );
        let shift = 0;
        while (shift < 2000 && taken(center.x + shift, center.y + shift))
          shift += 40;
        pos = { x: center.x + shift, y: center.y + shift };
      }
      const node = {
        id: newNodeId(type),
        type,
        position: pos || { x: 100, y: 100 },
        data: { label: "", ...JSON.parse(JSON.stringify(def.defaults || {})) }
      };
      setNodes(nds => [
        ...nds.map(n => ({ ...n, selected: false })),
        { ...node, selected: true }
      ]);
      if (parent) {
        const used = edges
          .filter(e => e.source === parent.id)
          .map(e => e.sourceHandle || "next");
        const outs = outputsOf(parent);
        const free =
          outs.find(h => !used.includes(h) && h !== "fail") || outs[0];
        if (free) {
          setEdges(eds =>
            addEdge(
              edgeView({
                id: `e_${parent.id}_${free}_${node.id}`,
                source: parent.id,
                sourceHandle: free,
                target: node.id,
                targetHandle: null
              }),
              eds
            )
          );
        }
      }
      setSelectedId(node.id);
      setDirty(true);
    },
    [readOnly, nodes, edges, rf, selectedId]
  );

  const onDrop = useCallback(
    e => {
      e.preventDefault();
      const type = e.dataTransfer.getData(DND_TYPE);
      if (!type || !rf) return;
      addNode(
        type,
        rf.screenToFlowPosition({ x: e.clientX - 110, y: e.clientY - 20 })
      );
    },
    [rf, addNode]
  );

  const updateNodeData = useCallback(
    data => {
      if (!selectedId) return;
      setNodes(nds => nds.map(n => (n.id === selectedId ? { ...n, data } : n)));
      // Saídas que deixaram de existir (opções da pergunta) perdem as ligações
      const node = nodes.find(n => n.id === selectedId);
      if (node) {
        const valid = outputsOf({ ...node, data });
        setEdges(eds =>
          eds.filter(
            e =>
              e.source !== selectedId ||
              valid.includes(e.sourceHandle || "next")
          )
        );
      }
      setIssues(prev => {
        if (!prev.byNode[selectedId]) return prev;
        const byNode = { ...prev.byNode };
        delete byNode[selectedId];
        return { ...prev, byNode };
      });
      setDirty(true);
    },
    [selectedId, nodes]
  );

  const deleteSelected = () => {
    if (!selectedId) return;
    setNodes(nds => nds.filter(n => n.id !== selectedId));
    setEdges(eds =>
      eds.filter(e => e.source !== selectedId && e.target !== selectedId)
    );
    setSelectedId(null);
    setDirty(true);
  };

  const graphPayload = () => ({
    nodes: nodes.map(({ id, type, position, data }) => ({
      id,
      type,
      position,
      data
    })),
    edges: edges.map(({ id, source, sourceHandle, target }) => ({
      id,
      source,
      sourceHandle: sourceHandle || null,
      target
    }))
  });

  const showIssues = list => {
    const byNode = {};
    const general = [];
    (list || []).forEach(it => {
      if (it.nodeId && !byNode[it.nodeId]) byNode[it.nodeId] = it.message;
      else if (!it.nodeId) general.push(it.message);
    });
    setIssues({ byNode, general });
    toast.error(i18n.t("flows.toasts.invalid"));
  };

  const save = async (silent = false) => {
    try {
      const { data } = await api.put(`/flows/${flowId}`, {
        graph: graphPayload()
      });
      setFlow(data);
      setDirty(false);
      if (!silent) toast.success(i18n.t("flows.toasts.saved"));
      return true;
    } catch (err) {
      toastError(err);
      return false;
    }
  };

  const handleSave = async () => {
    setBusy(true);
    await save();
    setBusy(false);
  };

  const handlePublish = async () => {
    setBusy(true);
    if (dirty && !(await save(true))) {
      setBusy(false);
      return;
    }
    try {
      const { data } = await api.post(`/flows/${flowId}/publish`);
      setFlow(data);
      setIssues({ byNode: {}, general: [] });
      toast.success(
        i18n.t("flows.toasts.published", {
          version: data.publishedVersion?.version || ""
        })
      );
    } catch (err) {
      if (err?.response?.status === 422) showIssues(err.response.data?.issues);
      else toastError(err);
    }
    setBusy(false);
  };

  const handleActive = async active => {
    try {
      const { data } = await api.post(`/flows/${flowId}/active`, { active });
      setFlow(f => ({ ...f, isActive: data.isActive }));
      toast.success(
        i18n.t(active ? "flows.toasts.activated" : "flows.toasts.paused")
      );
    } catch (err) {
      toastError(err);
    }
  };

  const handleSettings = async form => {
    try {
      const { data } = await api.put(`/flows/${flowId}`, {
        name: form.name,
        description: form.description,
        whatsappId: form.whatsappId || null,
        sendWindow: form.sendWindow,
        stopRules: form.stopRules
      });
      setFlow(f => ({ ...data, graph: f.graph }));
      setSettingsOpen(false);
      toast.success(i18n.t("flows.toasts.saved"));
    } catch (err) {
      toastError(err);
    }
  };

  const handleTest = async ({ number, variables }) => {
    if (dirty && !(await save(true))) return false;
    try {
      const { data } = await api.post(`/flows/${flowId}/test`, {
        number,
        variables
      });
      setTestOpen(false);
      toast.success(i18n.t("flows.toasts.testStarted"));
      setOpenRunId(data.runId);
      setTab("runs");
      return true;
    } catch (err) {
      if (err?.response?.status === 422) {
        setTestOpen(false);
        showIssues(err.response.data?.issues);
      } else toastError(err);
      return false;
    }
  };

  const clearOpenRun = useCallback(() => setOpenRunId(null), []);

  if (!flow) {
    return (
      <Box p={6} textAlign="center">
        <CircularProgress />
      </Box>
    );
  }

  const triggerNode = nodes.find(
    n => NODE_DEFS[n.type]?.category === "trigger"
  );

  return (
    <div className={classes.page}>
      <Prompt when={dirty} message={i18n.t("flows.editor.unsaved")} />
      <FlowSettingsDialog
        open={settingsOpen}
        flow={flow}
        whatsapps={lists.whatsapps}
        readOnly={readOnly}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSettings}
      />
      <FlowTestDialog
        open={testOpen}
        onClose={() => setTestOpen(false)}
        onStart={handleTest}
        triggerType={
          triggerNode ? triggerNode.type.replace("trigger_", "") : null
        }
      />

      <Paper variant="outlined" className={classes.header}>
        <IconButton size="small" onClick={() => history.push("/flows")}>
          <ArrowBackIcon />
        </IconButton>
        <Box style={{ minWidth: 0 }}>
          <Typography variant="h6" noWrap style={{ lineHeight: 1.2 }}>
            {flow.name}
          </Typography>
          {flow.description && (
            <Typography
              variant="caption"
              color="textSecondary"
              noWrap
              display="block"
            >
              {flow.description}
            </Typography>
          )}
        </Box>
        <Chip
          size="small"
          label={
            flow.publishedVersion
              ? `v${flow.publishedVersion.version} ${i18n.t("flows.status.published")}`
              : i18n.t("flows.status.neverPublished")
          }
        />
        {(dirty || (flow.publishedVersion && flow.hasDraftChanges)) && (
          <Chip
            size="small"
            style={{ background: "#FFF3E0" }}
            label={
              dirty
                ? i18n.t("flows.status.unsaved")
                : i18n.t("flows.status.draftChanges")
            }
          />
        )}
        <Tooltip
          title={!flow.publishedVersionId ? i18n.t("flows.publishFirst") : ""}
        >
          <span style={{ display: "flex", alignItems: "center" }}>
            <Switch
              color="primary"
              size="small"
              checked={!!flow.isActive}
              disabled={readOnly || !flow.publishedVersionId}
              onChange={e => handleActive(e.target.checked)}
            />
            <Typography
              variant="body2"
              style={{ color: flow.isActive ? "#2E7D32" : undefined }}
            >
              {flow.isActive
                ? i18n.t("flows.status.active")
                : i18n.t("flows.status.paused")}
            </Typography>
          </span>
        </Tooltip>
        <Box style={{ flex: 1 }} />
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab
            style={{ minWidth: 96 }}
            value="editor"
            label={i18n.t("flows.editor.tabEditor")}
          />
          <Tab
            style={{ minWidth: 96 }}
            value="runs"
            label={i18n.t("flows.editor.tabRuns")}
          />
          <Tab
            style={{ minWidth: 96 }}
            value="metrics"
            label={i18n.t("flows.editor.tabMetrics")}
          />
        </Tabs>
        <Button
          size="small"
          startIcon={<SettingsIcon />}
          onClick={() => setSettingsOpen(true)}
        >
          {i18n.t("flows.buttons.settings")}
        </Button>
        {!readOnly && (
          <>
            <Button
              size="small"
              startIcon={<PlayCircleOutlineIcon />}
              disabled={busy}
              onClick={() => setTestOpen(true)}
            >
              {i18n.t("flows.buttons.test")}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<SaveIcon />}
              disabled={busy || !dirty}
              onClick={handleSave}
            >
              {i18n.t("flows.buttons.save")}
            </Button>
            <Button
              size="small"
              variant="contained"
              color="primary"
              startIcon={<PublishIcon />}
              disabled={busy}
              onClick={handlePublish}
            >
              {i18n.t("flows.buttons.publish")}
            </Button>
          </>
        )}
      </Paper>

      {tab === "metrics" ? (
        <Paper
          variant="outlined"
          style={{ flex: 1, marginTop: 8, overflowY: "auto" }}
        >
          <FlowMetricsPanel flowId={flowId} lists={lists} />
        </Paper>
      ) : tab === "runs" ? (
        <Paper
          variant="outlined"
          style={{ flex: 1, marginTop: 8, overflowY: "auto" }}
        >
          <FlowRunsPanel
            flowId={flowId}
            lists={lists}
            isAdmin={isAdmin}
            openRunId={openRunId}
            onOpenRunHandled={clearOpenRun}
          />
        </Paper>
      ) : (
        <>
          {readOnly && (
            <Typography
              variant="body2"
              color="textSecondary"
              style={{ margin: "6px 4px" }}
            >
              {i18n.t("flows.editor.readOnly")}
            </Typography>
          )}
          {(issues.general.length > 0 ||
            Object.keys(issues.byNode).length > 0) && (
            <Paper
              variant="outlined"
              className={classes.issues}
              style={{ marginTop: 8 }}
            >
              <Typography variant="body2" style={{ fontWeight: 600 }}>
                {i18n.t("flows.editor.issuesTitle")}
              </Typography>
              {issues.general.map(m => (
                <Typography key={m} variant="body2">
                  • {m}
                </Typography>
              ))}
              {Object.keys(issues.byNode).map(id => (
                <Typography
                  key={id}
                  variant="body2"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setSelectedId(id);
                    setNodes(nds =>
                      nds.map(n => ({ ...n, selected: n.id === id }))
                    );
                    const n = nodes.find(x => x.id === id);
                    if (n && rf)
                      rf.setCenter(n.position.x + 110, n.position.y + 40, {
                        zoom: 1,
                        duration: 300
                      });
                  }}
                >
                  • {issues.byNode[id]}
                </Typography>
              ))}
            </Paper>
          )}
          <div className={classes.body} style={{ marginTop: 8 }}>
            {!readOnly && (
              <Paper variant="outlined" className={classes.palette}>
                <Typography
                  variant="caption"
                  color="textSecondary"
                  display="block"
                  style={{ marginBottom: 6 }}
                >
                  {i18n.t("flows.editor.paletteHint")}
                </Typography>
                {CATEGORIES.map(cat => (
                  <Box key={cat.key} mb={1}>
                    <Typography
                      variant="overline"
                      style={{ color: cat.color, lineHeight: 1.6 }}
                    >
                      {i18n.t(`flows.categories.${cat.key}`)}
                    </Typography>
                    {Object.keys(NODE_DEFS)
                      .filter(type => NODE_DEFS[type].category === cat.key)
                      .map(type => {
                        const def = NODE_DEFS[type];
                        const Icon = def.icon;
                        const disabled =
                          def.category === "trigger" && hasTrigger;
                        return (
                          <Tooltip
                            key={type}
                            title={i18n.t(`flows.nodes.${type}.description`)}
                            placement="right"
                          >
                            <div
                              data-testid={`palette-${type}`}
                              className={`${classes.paletteItem} ${disabled ? classes.paletteDisabled : ""}`}
                              style={{
                                borderLeft: `4px solid ${categoryColor(def.category)}`
                              }}
                              draggable={!disabled}
                              onDragStart={e => {
                                e.dataTransfer.setData(DND_TYPE, type);
                                e.dataTransfer.effectAllowed = "move";
                              }}
                              onClick={() => !disabled && addNode(type)}
                            >
                              <Icon
                                style={{
                                  fontSize: 16,
                                  color: categoryColor(def.category)
                                }}
                              />
                              {nodeLabel(type)}
                            </div>
                          </Tooltip>
                        );
                      })}
                  </Box>
                ))}
              </Paper>
            )}
            <Paper
              variant="outlined"
              className={classes.canvas}
              ref={wrapperRef}
            >
              <FlowEditorContext.Provider value={ctx}>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  nodeTypes={nodeTypes}
                  onInit={setRf}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onNodeClick={(_, n) => setSelectedId(n.id)}
                  onPaneClick={() => setSelectedId(null)}
                  onDrop={onDrop}
                  onDragOver={e => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                  }}
                  nodesDraggable={!readOnly}
                  nodesConnectable={!readOnly}
                  deleteKeyCode={readOnly ? null : ["Backspace", "Delete"]}
                  fitView
                  fitViewOptions={{ maxZoom: 1 }}
                  minZoom={0.2}
                  proOptions={{ hideAttribution: true }}
                >
                  <Background gap={16} />
                  <Controls showInteractive={false} />
                  <MiniMap
                    pannable
                    zoomable
                    nodeColor={n => categoryColor(NODE_DEFS[n.type]?.category)}
                  />
                </ReactFlow>
              </FlowEditorContext.Provider>
              {!nodes.length && (
                <Box
                  style={{
                    position: "absolute",
                    top: "40%",
                    left: 0,
                    right: 0,
                    textAlign: "center",
                    pointerEvents: "none"
                  }}
                >
                  <Typography variant="h6" color="textSecondary">
                    {i18n.t("flows.editor.emptyTitle")}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {i18n.t("flows.editor.emptyHint")}
                  </Typography>
                </Box>
              )}
            </Paper>
            <Paper variant="outlined" className={classes.side}>
              <NodeConfigPanel
                node={selectedNode}
                onChange={updateNodeData}
                onDelete={deleteSelected}
                lists={lists}
                readOnly={readOnly}
              />
            </Paper>
          </div>
        </>
      )}
    </div>
  );
};

const FlowEditor = () => (
  <ReactFlowProvider>
    <FlowEditorInner />
  </ReactFlowProvider>
);

export default FlowEditor;
