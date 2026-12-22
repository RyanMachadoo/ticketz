import React from "react";
import { makeStyles } from "@material-ui/core/styles";
import {
  Button,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography
} from "@material-ui/core";
import { AddCircleOutline, DeleteOutline } from "@material-ui/icons";
import { i18n } from "../../translate/i18n";

/** Ferramentas externas do agente: estoque, API, webhook e transferência. */

const useStyles = makeStyles(theme => ({
  section: { marginTop: theme.spacing(2) },
  toolCard: { padding: theme.spacing(2), marginTop: theme.spacing(1.5) },
  paramRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1),
    alignItems: "center",
    marginTop: theme.spacing(0.5)
  }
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

const ToolsEditor = ({ tools, onChange, kinds }) => {
  const classes = useStyles();
  const updateTool = (idx, patch) =>
    onChange(
      tools.map((tool, i) => (i === idx ? { ...tool, ...patch } : tool))
    );
  const removeTool = idx => onChange(tools.filter((_, i) => i !== idx));

  const addParam = idx =>
    updateTool(idx, {
      parameters: [...(tools[idx].parameters || []), emptyParam()]
    });

  const updateParam = (idx, pIdx, patch) =>
    updateTool(idx, {
      parameters: (tools[idx].parameters || []).map((p, i) =>
        i === pIdx ? { ...p, ...patch } : p
      )
    });

  const removeParam = (idx, pIdx) =>
    updateTool(idx, {
      parameters: (tools[idx].parameters || []).filter((_, i) => i !== pIdx)
    });

  const addHeader = idx =>
    updateTool(idx, {
      headers: [...(tools[idx].headers || []), emptyHeader()]
    });

  const updateHeader = (idx, hIdx, patch) =>
    updateTool(idx, {
      headers: (tools[idx].headers || []).map((h, i) =>
        i === hIdx ? { ...h, ...patch } : h
      )
    });

  const removeHeader = (idx, hIdx) =>
    updateTool(idx, {
      headers: (tools[idx].headers || []).filter((_, i) => i !== hIdx)
    });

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
    <Paper
      variant="outlined"
      className={classes.toolCard}
      key={idx}
      data-testid={`tool-${idx}`}
    >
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
    <>
      {tools.map((tool, idx) => renderTool(tool, idx))}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {kinds.map(([kind, label]) => (
          <Button
            key={kind}
            size="small"
            variant="outlined"
            startIcon={<AddCircleOutline />}
            onClick={() => onChange([...tools, newTool(kind)])}
            data-testid={`tool-add-${kind}`}
          >
            {i18n.t(`aiAgents.modal.${label}`)}
          </Button>
        ))}
      </div>
    </>
  );
};

export default ToolsEditor;
