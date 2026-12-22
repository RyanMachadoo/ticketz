import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core/styles";
import {
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";
import { AddCircleOutline, DeleteOutline } from "@material-ui/icons";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import {
  CLAUDE_MODELS,
  DEFAULT_CLAUDE_MODEL,
  isRetiredModel,
  usesTemperature
} from "../../helpers/claudeModels";
import toastError from "../../errors/toastError";
import SystemToolsSection from "./SystemToolsSection";

const useStyles = makeStyles(theme => ({
  section: {
    marginTop: theme.spacing(2),
    marginBottom: theme.spacing(1)
  },
  toolCard: {
    padding: theme.spacing(1.5),
    marginBottom: theme.spacing(1.5)
  },
  fullWidth: { width: "100%" },
  paramRow: {
    display: "flex",
    gap: 8,
    alignItems: "center",
    marginTop: 6
  },
  hint: { marginBottom: theme.spacing(1) }
}));

const emptyParam = () => ({
  name: "",
  type: "string",
  description: "",
  required: false
});

const emptyHeader = () => ({ key: "", value: "" });

const newTool = kind => {
  if (kind === "transfer") {
    return { kind: "transfer", description: "" };
  }
  if (kind === "estoque") {
    return {
      kind: "estoque",
      description: "",
      baseUrl: "",
      path: "/seminovos"
    };
  }
  if (kind === "webhook") {
    return {
      kind: "webhook",
      name: "",
      description: "",
      event: "agent.custom",
      parameters: []
    };
  }
  return {
    kind: "http",
    name: "",
    description: "",
    method: "GET",
    url: "",
    headers: [],
    bodyTemplate: "",
    parameters: []
  };
};

const defaultForm = {
  name: "",
  apiKey: "",
  anthropicWorkspaceId: "",
  model: DEFAULT_CLAUDE_MODEL,
  maxTokens: 1024,
  temperature: 0.7,
  maxToolSteps: 5,
  inactivityTimeoutMinutes: 30,
  conversationResetDays: 3,
  repeatTransferThreshold: 3,
  campaigns: [],
  sellers: [],
  sellerNotifyWhatsappId: "",
  sellerTemplateName: "",
  sellerTemplateLang: "pt_BR",
  isActive: true,
  systemPrompt: "",
  tools: [],
  queueIds: [],
  transferQueueId: "",
  guardrails: {
    maxToolCallsPerTurn: "",
    allowedDomains: "",
    blockedDomains: "",
    blockedKeywords: "",
    maskPii: false
  },
  systemTools: {}
};

const AIAgentModal = ({ open, onClose, agentId }) => {
  const classes = useStyles();
  const [form, setForm] = useState(defaultForm);
  const [queues, setQueues] = useState([]);
  const [connections, setConnections] = useState([]);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [knowledgeDocs, setKnowledgeDocs] = useState([]);
  const [knowledgeBusy, setKnowledgeBusy] = useState(false);

  const loadKnowledge = async () => {
    if (!agentId) return;
    try {
      const { data } = await api.get(`/ai-agents/${agentId}/knowledge`);
      setKnowledgeDocs(Array.isArray(data) ? data : []);
    } catch (err) {
      // best-effort
    }
  };

  const handleKnowledgeUpload = async e => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length || !agentId) return;
    const fd = new FormData();
    files.forEach(f => fd.append("file", f));
    setKnowledgeBusy(true);
    try {
      await api.post(`/ai-agents/${agentId}/knowledge`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      await loadKnowledge();
    } catch (err) {
      toastError(err);
    }
    setKnowledgeBusy(false);
  };

  const handleKnowledgeDelete = async docId => {
    if (!agentId) return;
    setKnowledgeBusy(true);
    try {
      await api.delete(`/ai-agents/${agentId}/knowledge/${docId}`);
      await loadKnowledge();
    } catch (err) {
      toastError(err);
    }
    setKnowledgeBusy(false);
  };

  useEffect(() => {
    if (!open) return;
    setForm(defaultForm);
    setHasApiKey(false);
    setKnowledgeDocs([]);
    if (agentId) loadKnowledge();

    (async () => {
      try {
        const { data: queuesData } = await api.get("/queue");
        setQueues(Array.isArray(queuesData) ? queuesData : []);
      } catch (err) {
        toastError(err);
      }

      try {
        const { data: waData } = await api.get("/whatsapp");
        setConnections(Array.isArray(waData) ? waData : []);
      } catch (err) {
        // lista de conexões é opcional (só para o seletor de aviso ao vendedor)
      }

      if (agentId) {
        try {
          const { data } = await api.get(`/ai-agents/${agentId}`);
          setHasApiKey(!!data.hasApiKey);
          setForm({
            name: data.name || "",
            apiKey: "",
            anthropicWorkspaceId: data.anthropicWorkspaceId || "",
            model: data.model || DEFAULT_CLAUDE_MODEL,
            maxTokens: data.maxTokens || 1024,
            temperature:
              data.temperature !== undefined ? Number(data.temperature) : 0.7,
            maxToolSteps: data.maxToolSteps || 5,
            inactivityTimeoutMinutes:
              data.inactivityTimeoutMinutes === undefined ||
              data.inactivityTimeoutMinutes === null
                ? 0
                : Number(data.inactivityTimeoutMinutes),
            conversationResetDays:
              data.conversationResetDays === undefined ||
              data.conversationResetDays === null
                ? 3
                : Number(data.conversationResetDays),
            repeatTransferThreshold:
              data.repeatTransferThreshold === undefined ||
              data.repeatTransferThreshold === null
                ? 3
                : Number(data.repeatTransferThreshold),
            campaigns: Array.isArray(data.campaigns) ? data.campaigns : [],
            sellers: Array.isArray(data.sellers)
              ? data.sellers.map(s => ({
                  ...s,
                  aliases: Array.isArray(s.aliases)
                    ? s.aliases.join(", ")
                    : s.aliases || ""
                }))
              : [],
            sellerNotifyWhatsappId:
              data.sellerNotifyWhatsappId === null ||
              data.sellerNotifyWhatsappId === undefined
                ? ""
                : data.sellerNotifyWhatsappId,
            sellerTemplateName: data.sellerTemplateName || "",
            sellerTemplateLang: data.sellerTemplateLang || "pt_BR",
            isActive: data.isActive !== undefined ? data.isActive : true,
            systemPrompt: data.systemPrompt || "",
            tools: Array.isArray(data.tools) ? data.tools : [],
            queueIds: Array.isArray(data.queueIds) ? data.queueIds : [],
            transferQueueId:
              data.transferQueueId === null || data.transferQueueId === undefined
                ? ""
                : data.transferQueueId,
            guardrails: {
              maxToolCallsPerTurn:
                data.guardrails && data.guardrails.maxToolCallsPerTurn
                  ? data.guardrails.maxToolCallsPerTurn
                  : "",
              allowedDomains:
                data.guardrails && Array.isArray(data.guardrails.allowedDomains)
                  ? data.guardrails.allowedDomains.join(", ")
                  : "",
              blockedDomains:
                data.guardrails && Array.isArray(data.guardrails.blockedDomains)
                  ? data.guardrails.blockedDomains.join(", ")
                  : "",
              blockedKeywords:
                data.guardrails &&
                Array.isArray(data.guardrails.blockedKeywords)
                  ? data.guardrails.blockedKeywords.join(", ")
                  : "",
              maskPii: !!(data.guardrails && data.guardrails.maskPii)
            },
            systemTools:
              data.systemTools && typeof data.systemTools === "object"
                ? data.systemTools
                : {}
          });
        } catch (err) {
          toastError(err);
        }
      }
    })();
  }, [open, agentId]);

  const setField = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const setGuardrail = (field, value) =>
    setForm(f => ({ ...f, guardrails: { ...f.guardrails, [field]: value } }));

  // ---- campaigns helpers ----
  const addCampaign = () =>
    setForm(f => ({
      ...f,
      campaigns: [
        ...f.campaigns,
        { titulo: "", descricao: "", validade: "", ativo: true }
      ]
    }));

  const updateCampaign = (idx, patch) =>
    setForm(f => ({
      ...f,
      campaigns: f.campaigns.map((c, i) => (i === idx ? { ...c, ...patch } : c))
    }));

  const removeCampaign = idx =>
    setForm(f => ({
      ...f,
      campaigns: f.campaigns.filter((_, i) => i !== idx)
    }));

  // ---- sellers helpers ----
  const addSeller = () =>
    setForm(f => ({
      ...f,
      sellers: [
        ...f.sellers,
        { nome: "", numero: "", aliases: "", ativo: true }
      ]
    }));

  const updateSeller = (idx, patch) =>
    setForm(f => ({
      ...f,
      sellers: f.sellers.map((s, i) => (i === idx ? { ...s, ...patch } : s))
    }));

  const removeSeller = idx =>
    setForm(f => ({
      ...f,
      sellers: f.sellers.filter((_, i) => i !== idx)
    }));

  // ---- tools helpers ----
  const addTool = kind =>
    setForm(f => ({ ...f, tools: [...f.tools, newTool(kind)] }));

  const removeTool = idx =>
    setForm(f => ({ ...f, tools: f.tools.filter((_, i) => i !== idx) }));

  const updateTool = (idx, patch) =>
    setForm(f => ({
      ...f,
      tools: f.tools.map((t, i) => (i === idx ? { ...t, ...patch } : t))
    }));

  const addParam = idx =>
    updateTool(idx, {
      parameters: [...(form.tools[idx].parameters || []), emptyParam()]
    });

  const updateParam = (idx, pIdx, patch) =>
    updateTool(idx, {
      parameters: (form.tools[idx].parameters || []).map((p, i) =>
        i === pIdx ? { ...p, ...patch } : p
      )
    });

  const removeParam = (idx, pIdx) =>
    updateTool(idx, {
      parameters: (form.tools[idx].parameters || []).filter(
        (_, i) => i !== pIdx
      )
    });

  const addHeader = idx =>
    updateTool(idx, {
      headers: [...(form.tools[idx].headers || []), emptyHeader()]
    });

  const updateHeader = (idx, hIdx, patch) =>
    updateTool(idx, {
      headers: (form.tools[idx].headers || []).map((h, i) =>
        i === hIdx ? { ...h, ...patch } : h
      )
    });

  const removeHeader = (idx, hIdx) =>
    updateTool(idx, {
      headers: (form.tools[idx].headers || []).filter((_, i) => i !== hIdx)
    });

  const handleSave = async () => {
    if (!form.name || form.name.trim().length < 2) {
      toast.error(i18n.t("aiAgents.modal.invalidName"));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        model: form.model,
        maxTokens: Number(form.maxTokens) || 1024,
        temperature: Number(form.temperature),
        maxToolSteps: Number(form.maxToolSteps) || 5,
        inactivityTimeoutMinutes: Number(form.inactivityTimeoutMinutes) || 0,
        conversationResetDays: Number(form.conversationResetDays) || 0,
        repeatTransferThreshold: Number(form.repeatTransferThreshold) || 0,
        campaigns: form.campaigns,
        sellers: form.sellers,
        sellerNotifyWhatsappId:
          form.sellerNotifyWhatsappId === "" ||
          form.sellerNotifyWhatsappId === null ||
          form.sellerNotifyWhatsappId === undefined
            ? null
            : Number(form.sellerNotifyWhatsappId),
        sellerTemplateName: form.sellerTemplateName
          ? form.sellerTemplateName.trim()
          : null,
        sellerTemplateLang: form.sellerTemplateLang || "pt_BR",
        isActive: form.isActive,
        systemPrompt: form.systemPrompt,
        tools: form.tools,
        queueIds: form.queueIds,
        transferQueueId:
          form.transferQueueId === "" ? null : Number(form.transferQueueId),
        anthropicWorkspaceId: form.anthropicWorkspaceId
          ? form.anthropicWorkspaceId.trim()
          : null,
        guardrails: {
          maxToolCallsPerTurn: Number(form.guardrails.maxToolCallsPerTurn) || 0,
          allowedDomains: form.guardrails.allowedDomains,
          blockedDomains: form.guardrails.blockedDomains,
          blockedKeywords: form.guardrails.blockedKeywords,
          maskPii: !!form.guardrails.maskPii
        },
        systemTools: form.systemTools || {}
      };
      // Só envia a chave se o usuário digitou uma nova.
      if (form.apiKey && form.apiKey.trim()) {
        payload.apiKey = form.apiKey.trim();
      }

      if (agentId) {
        await api.put(`/ai-agents/${agentId}`, payload);
      } else {
        await api.post("/ai-agents", payload);
      }
      toast.success(i18n.t("aiAgents.toasts.saved"));
      onClose();
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  const renderParams = (tool, idx) => (
    <div className={classes.section}>
      <Typography variant="caption" color="textSecondary">
        {i18n.t("aiAgents.modal.parameters")}
      </Typography>
      {(tool.parameters || []).map((p, pIdx) => (
        <div className={classes.paramRow} key={pIdx}>
          <TextField
            label={i18n.t("aiAgents.modal.paramName")}
            value={p.name}
            onChange={e => updateParam(idx, pIdx, { name: e.target.value })}
            margin="dense"
          />
          <FormControl margin="dense" style={{ minWidth: 110 }}>
            <InputLabel>{i18n.t("aiAgents.modal.paramType")}</InputLabel>
            <Select
              value={p.type}
              onChange={e => updateParam(idx, pIdx, { type: e.target.value })}
            >
              <MenuItem value="string">string</MenuItem>
              <MenuItem value="number">number</MenuItem>
              <MenuItem value="boolean">boolean</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label={i18n.t("aiAgents.modal.paramDesc")}
            value={p.description}
            onChange={e =>
              updateParam(idx, pIdx, { description: e.target.value })
            }
            margin="dense"
            style={{ flex: 1 }}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={!!p.required}
                onChange={e =>
                  updateParam(idx, pIdx, { required: e.target.checked })
                }
              />
            }
            label={i18n.t("aiAgents.modal.paramRequired")}
          />
          <IconButton size="small" onClick={() => removeParam(idx, pIdx)}>
            <DeleteOutline fontSize="small" />
          </IconButton>
        </div>
      ))}
      <Button
        size="small"
        startIcon={<AddCircleOutline />}
        onClick={() => addParam(idx)}
      >
        {i18n.t("aiAgents.modal.addParam")}
      </Button>
    </div>
  );

  const renderTool = (tool, idx) => (
    <Paper variant="outlined" className={classes.toolCard} key={idx}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <Chip
          size="small"
          color="primary"
          label={i18n.t(`aiAgents.modal.kind.${tool.kind}`)}
        />
        <IconButton size="small" onClick={() => removeTool(idx)}>
          <DeleteOutline fontSize="small" />
        </IconButton>
      </div>

      {tool.kind !== "transfer" && tool.kind !== "estoque" && (
        <TextField
          label={i18n.t("aiAgents.modal.toolName")}
          helperText={i18n.t("aiAgents.modal.toolNameHint")}
          value={tool.name || ""}
          onChange={e => updateTool(idx, { name: e.target.value })}
          fullWidth
          margin="dense"
        />
      )}

      <TextField
        label={i18n.t("aiAgents.modal.toolDesc")}
        helperText={i18n.t("aiAgents.modal.toolDescHint")}
        value={tool.description || ""}
        onChange={e => updateTool(idx, { description: e.target.value })}
        fullWidth
        margin="dense"
        multiline
      />

      {tool.kind === "webhook" && (
        <TextField
          label={i18n.t("aiAgents.modal.event")}
          helperText={i18n.t("aiAgents.modal.eventHint")}
          value={tool.event || ""}
          onChange={e => updateTool(idx, { event: e.target.value })}
          fullWidth
          margin="dense"
        />
      )}

      {tool.kind === "estoque" && (
        <Grid container spacing={1}>
          <Grid item xs={12} sm={7}>
            <TextField
              label={i18n.t("aiAgents.modal.estoqueBaseUrl")}
              helperText={i18n.t("aiAgents.modal.estoqueBaseUrlHint")}
              value={tool.baseUrl || ""}
              onChange={e => updateTool(idx, { baseUrl: e.target.value })}
              fullWidth
              margin="dense"
              placeholder="https://www.francauto.com.br"
            />
          </Grid>
          <Grid item xs={12} sm={5}>
            <TextField
              label={i18n.t("aiAgents.modal.estoquePath")}
              helperText={i18n.t("aiAgents.modal.estoquePathHint")}
              value={tool.path || ""}
              onChange={e => updateTool(idx, { path: e.target.value })}
              fullWidth
              margin="dense"
              placeholder="/seminovos"
            />
          </Grid>
        </Grid>
      )}

      {tool.kind === "http" && (
        <>
          <Grid container spacing={1}>
            <Grid item xs={3}>
              <FormControl margin="dense" fullWidth>
                <InputLabel>{i18n.t("aiAgents.modal.method")}</InputLabel>
                <Select
                  value={tool.method || "GET"}
                  onChange={e => updateTool(idx, { method: e.target.value })}
                >
                  {["GET", "POST", "PUT", "PATCH", "DELETE"].map(m => (
                    <MenuItem key={m} value={m}>
                      {m}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={9}>
              <TextField
                label={i18n.t("aiAgents.modal.url")}
                helperText={i18n.t("aiAgents.modal.urlHint")}
                value={tool.url || ""}
                onChange={e => updateTool(idx, { url: e.target.value })}
                fullWidth
                margin="dense"
              />
            </Grid>
          </Grid>

          <Typography variant="caption" color="textSecondary">
            {i18n.t("aiAgents.modal.headers")}
          </Typography>
          {(tool.headers || []).map((h, hIdx) => (
            <div className={classes.paramRow} key={hIdx}>
              <TextField
                label="Header"
                value={h.key}
                onChange={e => updateHeader(idx, hIdx, { key: e.target.value })}
                margin="dense"
              />
              <TextField
                label="Valor"
                value={h.value}
                onChange={e =>
                  updateHeader(idx, hIdx, { value: e.target.value })
                }
                margin="dense"
                style={{ flex: 1 }}
              />
              <IconButton size="small" onClick={() => removeHeader(idx, hIdx)}>
                <DeleteOutline fontSize="small" />
              </IconButton>
            </div>
          ))}
          <Button
            size="small"
            startIcon={<AddCircleOutline />}
            onClick={() => addHeader(idx)}
          >
            {i18n.t("aiAgents.modal.addHeader")}
          </Button>

          <TextField
            label={i18n.t("aiAgents.modal.bodyTemplate")}
            helperText={i18n.t("aiAgents.modal.bodyTemplateHint")}
            value={tool.bodyTemplate || ""}
            onChange={e => updateTool(idx, { bodyTemplate: e.target.value })}
            fullWidth
            margin="dense"
            multiline
            minRows={2}
          />
        </>
      )}

      {tool.kind !== "transfer" &&
        tool.kind !== "estoque" &&
        renderParams(tool, idx)}
    </Paper>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>
        {agentId
          ? i18n.t("aiAgents.modal.editTitle")
          : i18n.t("aiAgents.modal.addTitle")}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label={i18n.t("aiAgents.modal.name")}
              value={form.name}
              onChange={e => setField("name", e.target.value)}
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              select
              label={i18n.t("aiAgents.modal.model")}
              helperText={
                isRetiredModel(form.model)
                  ? i18n.t("aiAgents.modal.modelRetired")
                  : i18n.t("aiAgents.modal.modelHint")
              }
              error={isRetiredModel(form.model)}
              value={form.model}
              onChange={e => setField("model", e.target.value)}
              fullWidth
              margin="dense"
              data-testid="agent-model"
            >
              {CLAUDE_MODELS.map(m => (
                <MenuItem key={m.id} value={m.id}>
                  {m.name} · {i18n.t(`aiAgents.modal.models.${m.hint}`)}
                </MenuItem>
              ))}
              {/* modelo atual fora da lista (versão anterior) */}
              {form.model && !CLAUDE_MODELS.some(m => m.id === form.model) && (
                <MenuItem value={form.model}>{form.model}</MenuItem>
              )}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label={i18n.t("aiAgents.modal.apiKey")}
              helperText={
                hasApiKey
                  ? i18n.t("aiAgents.modal.apiKeyKeep")
                  : i18n.t("aiAgents.modal.apiKeyHint")
              }
              value={form.apiKey}
              onChange={e => setField("apiKey", e.target.value)}
              fullWidth
              margin="dense"
              type="password"
              placeholder={hasApiKey ? "••••••••" : ""}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label={i18n.t("aiAgents.modal.workspaceId")}
              helperText={i18n.t("aiAgents.modal.workspaceIdHint")}
              value={form.anthropicWorkspaceId}
              onChange={e => setField("anthropicWorkspaceId", e.target.value)}
              fullWidth
              margin="dense"
              placeholder="ex.: 9d1f... (deixe vazio se a key for de workspace)"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              label={i18n.t("aiAgents.modal.maxTokens")}
              type="number"
              value={form.maxTokens}
              onChange={e => setField("maxTokens", e.target.value)}
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              label={i18n.t("aiAgents.modal.temperature")}
              type="number"
              inputProps={{ step: 0.1, min: 0, max: 1 }}
              value={form.temperature}
              onChange={e => setField("temperature", e.target.value)}
              disabled={!usesTemperature(form.model)}
              helperText={
                usesTemperature(form.model)
                  ? ""
                  : i18n.t("aiAgents.modal.temperatureUnused")
              }
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              label={i18n.t("aiAgents.modal.maxToolSteps")}
              type="number"
              value={form.maxToolSteps}
              onChange={e => setField("maxToolSteps", e.target.value)}
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              label={i18n.t("aiAgents.modal.inactivityTimeout")}
              helperText={i18n.t("aiAgents.modal.inactivityTimeoutHint")}
              type="number"
              inputProps={{ min: 0 }}
              value={form.inactivityTimeoutMinutes}
              onChange={e =>
                setField("inactivityTimeoutMinutes", e.target.value)
              }
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              label={i18n.t("aiAgents.modal.conversationResetDays")}
              helperText={i18n.t("aiAgents.modal.conversationResetDaysHint")}
              type="number"
              inputProps={{ min: 0 }}
              value={form.conversationResetDays}
              onChange={e => setField("conversationResetDays", e.target.value)}
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              label={i18n.t("aiAgents.modal.repeatTransfer")}
              helperText={i18n.t("aiAgents.modal.repeatTransferHint")}
              type="number"
              inputProps={{ min: 0 }}
              value={form.repeatTransferThreshold}
              onChange={e =>
                setField("repeatTransferThreshold", e.target.value)
              }
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <FormControlLabel
              control={
                <Switch
                  checked={!!form.isActive}
                  onChange={e => setField("isActive", e.target.checked)}
                  color="primary"
                />
              }
              label={i18n.t("aiAgents.modal.active")}
            />
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth margin="dense">
              <InputLabel>{i18n.t("aiAgents.modal.queues")}</InputLabel>
              <Select
                multiple
                value={form.queueIds}
                onChange={e => setField("queueIds", e.target.value)}
                renderValue={selected =>
                  queues
                    .filter(q => selected.includes(q.id))
                    .map(q => q.name)
                    .join(", ")
                }
              >
                {queues.map(q => (
                  <MenuItem key={q.id} value={q.id}>
                    <Checkbox checked={form.queueIds.indexOf(q.id) > -1} />
                    {q.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" color="textSecondary">
              {i18n.t("aiAgents.modal.queuesHint")}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth margin="dense">
              <InputLabel>{i18n.t("aiAgents.modal.transferQueue")}</InputLabel>
              <Select
                value={form.transferQueueId}
                onChange={e => setField("transferQueueId", e.target.value)}
              >
                <MenuItem value="">
                  <em>{i18n.t("aiAgents.modal.transferQueueDefault")}</em>
                </MenuItem>
                {queues.map(q => (
                  <MenuItem key={q.id} value={q.id}>
                    {q.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" color="textSecondary">
              {i18n.t("aiAgents.modal.transferQueueHint")}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <TextField
              label={i18n.t("aiAgents.modal.systemPrompt")}
              helperText={i18n.t("aiAgents.modal.systemPromptHint")}
              value={form.systemPrompt}
              onChange={e => setField("systemPrompt", e.target.value)}
              fullWidth
              margin="dense"
              multiline
              minRows={5}
            />
          </Grid>
        </Grid>

        <Divider className={classes.section} />
        <Typography variant="subtitle1">
          {i18n.t("aiAgents.modal.campaignsTitle")}
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {i18n.t("aiAgents.modal.campaignsHint")}
        </Typography>

        {form.campaigns.map((c, idx) => (
          <Paper variant="outlined" className={classes.toolCard} key={idx}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={c.ativo !== false}
                    onChange={e =>
                      updateCampaign(idx, { ativo: e.target.checked })
                    }
                    color="primary"
                  />
                }
                label={i18n.t("aiAgents.modal.campaignActive")}
              />
              <IconButton size="small" onClick={() => removeCampaign(idx)}>
                <DeleteOutline fontSize="small" />
              </IconButton>
            </div>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={8}>
                <TextField
                  label={i18n.t("aiAgents.modal.campaignTitle")}
                  value={c.titulo || ""}
                  onChange={e => updateCampaign(idx, { titulo: e.target.value })}
                  fullWidth
                  margin="dense"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label={i18n.t("aiAgents.modal.campaignValidity")}
                  value={c.validade || ""}
                  onChange={e =>
                    updateCampaign(idx, { validade: e.target.value })
                  }
                  fullWidth
                  margin="dense"
                  placeholder="31/10/2026"
                />
              </Grid>
            </Grid>
            <TextField
              label={i18n.t("aiAgents.modal.campaignDesc")}
              value={c.descricao || ""}
              onChange={e => updateCampaign(idx, { descricao: e.target.value })}
              fullWidth
              margin="dense"
              multiline
            />
          </Paper>
        ))}
        <Button
          size="small"
          variant="outlined"
          startIcon={<AddCircleOutline />}
          onClick={addCampaign}
        >
          {i18n.t("aiAgents.modal.addCampaign")}
        </Button>

        <Divider className={classes.section} />
        <Typography variant="subtitle1">
          {i18n.t("aiAgents.modal.sellersTitle")}
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {i18n.t("aiAgents.modal.sellersHint")}
        </Typography>

        {form.sellers.map((s, idx) => (
          <Paper variant="outlined" className={classes.toolCard} key={idx}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={s.ativo !== false}
                    onChange={e =>
                      updateSeller(idx, { ativo: e.target.checked })
                    }
                    color="primary"
                  />
                }
                label={i18n.t("aiAgents.modal.sellerActive")}
              />
              <IconButton size="small" onClick={() => removeSeller(idx)}>
                <DeleteOutline fontSize="small" />
              </IconButton>
            </div>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={5}>
                <TextField
                  label={i18n.t("aiAgents.modal.sellerName")}
                  value={s.nome || ""}
                  onChange={e => updateSeller(idx, { nome: e.target.value })}
                  fullWidth
                  margin="dense"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label={i18n.t("aiAgents.modal.sellerNumber")}
                  helperText={i18n.t("aiAgents.modal.sellerNumberHint")}
                  value={s.numero || ""}
                  onChange={e => updateSeller(idx, { numero: e.target.value })}
                  fullWidth
                  margin="dense"
                  placeholder="5516999998888"
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label={i18n.t("aiAgents.modal.sellerAliases")}
                  helperText={i18n.t("aiAgents.modal.sellerAliasesHint")}
                  value={s.aliases || ""}
                  onChange={e => updateSeller(idx, { aliases: e.target.value })}
                  fullWidth
                  margin="dense"
                />
              </Grid>
            </Grid>
          </Paper>
        ))}
        <Button
          size="small"
          variant="outlined"
          startIcon={<AddCircleOutline />}
          onClick={addSeller}
        >
          {i18n.t("aiAgents.modal.addSeller")}
        </Button>

        <Grid container spacing={1} style={{ marginTop: 8 }}>
          <Grid item xs={12}>
            <FormControl fullWidth margin="dense">
              <InputLabel>
                {i18n.t("aiAgents.modal.sellerNotifyConnection")}
              </InputLabel>
              <Select
                value={form.sellerNotifyWhatsappId || ""}
                onChange={e =>
                  setField("sellerNotifyWhatsappId", e.target.value)
                }
              >
                <MenuItem value="">
                  <em>{i18n.t("aiAgents.modal.sellerNotifyConnectionDefault")}</em>
                </MenuItem>
                {connections.map(c => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                    {c.channel ? ` — ${c.channel}` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" color="textSecondary">
              {i18n.t("aiAgents.modal.sellerNotifyConnectionHint")}
            </Typography>
          </Grid>
        </Grid>

        <Grid container spacing={1} style={{ marginTop: 8 }}>
          <Grid item xs={12} sm={8}>
            <TextField
              label={i18n.t("aiAgents.modal.sellerTemplateName")}
              helperText={i18n.t("aiAgents.modal.sellerTemplateNameHint")}
              value={form.sellerTemplateName}
              onChange={e => setField("sellerTemplateName", e.target.value)}
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label={i18n.t("aiAgents.modal.sellerTemplateLang")}
              value={form.sellerTemplateLang}
              onChange={e => setField("sellerTemplateLang", e.target.value)}
              fullWidth
              margin="dense"
              placeholder="pt_BR"
            />
          </Grid>
        </Grid>

        <Divider className={classes.section} />
        <SystemToolsSection
          value={form.systemTools}
          onChange={v => setField("systemTools", v)}
        />

        <Divider className={classes.section} />
        <Typography variant="subtitle1">
          {i18n.t("aiAgents.modal.guardrailsTitle")}
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {i18n.t("aiAgents.modal.guardrailsHint")}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <TextField
              label={i18n.t("aiAgents.modal.maxToolCallsPerTurn")}
              helperText={i18n.t("aiAgents.modal.maxToolCallsPerTurnHint")}
              type="number"
              inputProps={{ min: 0 }}
              value={form.guardrails.maxToolCallsPerTurn}
              onChange={e =>
                setGuardrail("maxToolCallsPerTurn", e.target.value)
              }
              fullWidth
              margin="dense"
            />
          </Grid>
          <Grid item xs={12} sm={8}>
            <FormControlLabel
              control={
                <Switch
                  checked={!!form.guardrails.maskPii}
                  onChange={e => setGuardrail("maskPii", e.target.checked)}
                  color="primary"
                />
              }
              label={i18n.t("aiAgents.modal.maskPii")}
            />
            <Typography variant="caption" color="textSecondary" display="block">
              {i18n.t("aiAgents.modal.maskPiiHint")}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label={i18n.t("aiAgents.modal.allowedDomains")}
              helperText={i18n.t("aiAgents.modal.allowedDomainsHint")}
              value={form.guardrails.allowedDomains}
              onChange={e => setGuardrail("allowedDomains", e.target.value)}
              fullWidth
              margin="dense"
              placeholder="api.meusistema.com, erp.francauto.com.br"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label={i18n.t("aiAgents.modal.blockedDomains")}
              helperText={i18n.t("aiAgents.modal.blockedDomainsHint")}
              value={form.guardrails.blockedDomains}
              onChange={e => setGuardrail("blockedDomains", e.target.value)}
              fullWidth
              margin="dense"
              placeholder="localhost, 169.254.169.254"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label={i18n.t("aiAgents.modal.blockedKeywords")}
              helperText={i18n.t("aiAgents.modal.blockedKeywordsHint")}
              value={form.guardrails.blockedKeywords}
              onChange={e => setGuardrail("blockedKeywords", e.target.value)}
              fullWidth
              margin="dense"
              placeholder="senha, cartão, cpf"
            />
          </Grid>
        </Grid>

        <Divider className={classes.section} />
        <Typography variant="subtitle1">
          {i18n.t("aiAgents.modal.toolsTitle")}
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {i18n.t("aiAgents.modal.toolsHint")}
        </Typography>

        {form.tools.map((tool, idx) => renderTool(tool, idx))}

        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddCircleOutline />}
            onClick={() => addTool("http")}
          >
            {i18n.t("aiAgents.modal.addHttp")}
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddCircleOutline />}
            onClick={() => addTool("webhook")}
          >
            {i18n.t("aiAgents.modal.addWebhook")}
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddCircleOutline />}
            onClick={() => addTool("transfer")}
          >
            {i18n.t("aiAgents.modal.addTransfer")}
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddCircleOutline />}
            onClick={() => addTool("estoque")}
          >
            {i18n.t("aiAgents.modal.addEstoque")}
          </Button>
        </div>

        <Divider className={classes.section} />
        <Typography variant="subtitle1">
          {i18n.t("aiAgents.modal.knowledgeTitle")}
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {i18n.t("aiAgents.modal.knowledgeHint")}
        </Typography>

        {!agentId && (
          <Typography variant="body2" color="textSecondary">
            {i18n.t("aiAgents.modal.knowledgeSaveFirst")}
          </Typography>
        )}

        {agentId && (
          <>
            {knowledgeDocs.map(doc => (
              <Paper
                variant="outlined"
                className={classes.toolCard}
                key={doc.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <div>
                  <Typography variant="body2">
                    <strong>{doc.title}</strong>
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {doc.chunkCount} {i18n.t("aiAgents.modal.knowledgeChunks")} ·{" "}
                    {doc.charCount} {i18n.t("aiAgents.modal.knowledgeChars")}
                  </Typography>
                </div>
                <Button
                  size="small"
                  color="secondary"
                  disabled={knowledgeBusy}
                  onClick={() => handleKnowledgeDelete(doc.id)}
                >
                  {i18n.t("aiAgents.modal.knowledgeRemove")}
                </Button>
              </Paper>
            ))}
            {!knowledgeDocs.length && (
              <Typography variant="body2" color="textSecondary">
                {i18n.t("aiAgents.modal.knowledgeEmpty")}
              </Typography>
            )}
            <div style={{ marginTop: 8 }}>
              <input
                id="knowledge-file-input"
                type="file"
                accept=".txt,.md,.markdown,.csv"
                multiple
                style={{ display: "none" }}
                onChange={handleKnowledgeUpload}
              />
              <label htmlFor="knowledge-file-input">
                <Button
                  size="small"
                  variant="outlined"
                  component="span"
                  startIcon={<AddCircleOutline />}
                  disabled={knowledgeBusy}
                >
                  {knowledgeBusy
                    ? i18n.t("aiAgents.modal.knowledgeUploading")
                    : i18n.t("aiAgents.modal.knowledgeUpload")}
                </Button>
              </label>
            </div>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary" disabled={saving}>
          {i18n.t("aiAgents.modal.cancel")}
        </Button>
        <Button
          onClick={handleSave}
          color="primary"
          variant="contained"
          disabled={saving}
        >
          {i18n.t("aiAgents.modal.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AIAgentModal;
