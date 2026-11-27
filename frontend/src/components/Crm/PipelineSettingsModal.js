import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";
import ArrowDownwardIcon from "@material-ui/icons/ArrowDownward";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import AddIcon from "@material-ui/icons/Add";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import ConfirmationModal from "../ConfirmationModal";
import { stageKindLabel } from "./utils";

const FIELD_TYPES = ["text", "number", "date", "select"];
const STAGE_KINDS = ["open", "won", "lost"];

const move = (list, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
};

/**
 * Configuração dos funis (somente admin): funis, etapas, campos extras e
 * motivos de perda.
 */
const PipelineSettingsModal = ({ open, onClose, onChanged }) => {
  const [pipelines, setPipelines] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [newStage, setNewStage] = useState({ name: "", kind: "open" });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = async keepId => {
    try {
      const { data } = await api.get("/crm/pipelines", { params: { all: 1 } });
      const list = Array.isArray(data) ? data : [];
      setPipelines(list);
      const id = keepId || selectedId || list[0]?.id || null;
      const current = list.find(p => p.id === id) || list[0] || null;
      setSelectedId(current?.id || null);
      setDraft(
        current
          ? {
              ...current,
              lostReasonsText: (current.lostReasons || []).join("\n"),
              customFields: (current.customFields || []).map(f => ({
                ...f,
                optionsText: (f.options || []).join(", ")
              }))
            }
          : null
      );
    } catch (err) {
      toastError(err);
    }
  };

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const changed = async keepId => {
    await load(keepId);
    if (onChanged) onChanged();
  };

  const selectPipeline = id => {
    setSelectedId(id);
    const p = pipelines.find(x => x.id === id);
    setDraft(
      p
        ? {
            ...p,
            lostReasonsText: (p.lostReasons || []).join("\n"),
            customFields: (p.customFields || []).map(f => ({
              ...f,
              optionsText: (f.options || []).join(", ")
            }))
          }
        : null
    );
  };

  const savePipeline = async () => {
    if (!draft) return;
    try {
      await api.put(`/crm/pipelines/${draft.id}`, {
        name: draft.name,
        color: draft.color,
        isActive: draft.isActive,
        lostReasons: String(draft.lostReasonsText || "")
          .split("\n")
          .map(s => s.trim())
          .filter(Boolean),
        customFields: (draft.customFields || []).map(f => ({
          key: f.key,
          label: f.label,
          type: f.type,
          options: String(f.optionsText || "")
            .split(",")
            .map(s => s.trim())
            .filter(Boolean)
        }))
      });
      toast.success(i18n.t("crm.settings.saved"));
      changed(draft.id);
    } catch (err) {
      toastError(err);
    }
  };

  const createPipeline = async () => {
    try {
      const { data } = await api.post("/crm/pipelines", {
        name: i18n.t("crm.settings.newPipelineName")
      });
      toast.success(i18n.t("crm.settings.created"));
      changed(data.id);
    } catch (err) {
      toastError(err);
    }
  };

  const deletePipeline = async () => {
    try {
      await api.delete(`/crm/pipelines/${draft.id}`);
      toast.success(i18n.t("crm.settings.deleted"));
      setSelectedId(null);
      changed(null);
    } catch (err) {
      toastError(err);
    }
  };

  const reorderPipelines = async (index, delta) => {
    const ordered = move(pipelines, index, delta);
    setPipelines(ordered);
    try {
      await api.put("/crm/pipelines/order", { ids: ordered.map(p => p.id) });
      if (onChanged) onChanged();
    } catch (err) {
      toastError(err);
      load();
    }
  };

  const saveStage = async stage => {
    try {
      await api.put(`/crm/stages/${stage.id}`, {
        name: stage.name,
        color: stage.color,
        kind: stage.kind
      });
      changed(draft.id);
    } catch (err) {
      toastError(err);
      load(draft.id);
    }
  };

  const setStage = (stageId, patch) =>
    setDraft(prev => ({
      ...prev,
      stages: prev.stages.map(s => (s.id === stageId ? { ...s, ...patch } : s))
    }));

  const reorderStages = async (index, delta) => {
    const ordered = move(draft.stages, index, delta);
    setDraft(prev => ({ ...prev, stages: ordered }));
    try {
      await api.put(`/crm/pipelines/${draft.id}/stages/order`, {
        ids: ordered.map(s => s.id)
      });
      changed(draft.id);
    } catch (err) {
      toastError(err);
      load(draft.id);
    }
  };

  const addStage = async () => {
    if (!newStage.name.trim()) return;
    try {
      await api.post(`/crm/pipelines/${draft.id}/stages`, newStage);
      setNewStage({ name: "", kind: "open" });
      changed(draft.id);
    } catch (err) {
      toastError(err);
    }
  };

  const deleteStage = async stageId => {
    try {
      await api.delete(`/crm/stages/${stageId}`);
      changed(draft.id);
    } catch (err) {
      toastError(err);
    }
  };

  const setFieldRow = (index, patch) =>
    setDraft(prev => ({
      ...prev,
      customFields: prev.customFields.map((f, i) =>
        i === index ? { ...f, ...patch } : f
      )
    }));

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>{i18n.t("crm.settings.title")}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Paper variant="outlined">
                <List dense>
                  {pipelines.map((p, index) => (
                    <ListItem
                      key={p.id}
                      button
                      selected={p.id === selectedId}
                      onClick={() => selectPipeline(p.id)}
                    >
                      <Box
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 5,
                          background: p.color,
                          marginRight: 8
                        }}
                      />
                      <ListItemText
                        primary={p.name}
                        secondary={
                          p.isActive ? null : i18n.t("crm.settings.inactive")
                        }
                      />
                      <IconButton
                        size="small"
                        onClick={e => {
                          e.stopPropagation();
                          reorderPipelines(index, -1);
                        }}
                      >
                        <ArrowUpwardIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={e => {
                          e.stopPropagation();
                          reorderPipelines(index, 1);
                        }}
                      >
                        <ArrowDownwardIcon fontSize="small" />
                      </IconButton>
                    </ListItem>
                  ))}
                </List>
                <Divider />
                <Button
                  fullWidth
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={createPipeline}
                >
                  {i18n.t("crm.settings.addPipeline")}
                </Button>
              </Paper>
            </Grid>

            <Grid item xs={12} md={9}>
              {draft && (
                <>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label={i18n.t("crm.settings.pipelineName")}
                        value={draft.name}
                        onChange={e =>
                          setDraft(prev => ({ ...prev, name: e.target.value }))
                        }
                        variant="outlined"
                        margin="dense"
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={6} sm={2}>
                      <TextField
                        label={i18n.t("crm.settings.color")}
                        type="color"
                        value={draft.color || "#2E5D8C"}
                        onChange={e =>
                          setDraft(prev => ({ ...prev, color: e.target.value }))
                        }
                        variant="outlined"
                        margin="dense"
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <FormControlLabel
                        control={
                          <Switch
                            color="primary"
                            checked={!!draft.isActive}
                            onChange={e =>
                              setDraft(prev => ({
                                ...prev,
                                isActive: e.target.checked
                              }))
                            }
                          />
                        }
                        label={i18n.t("crm.settings.active")}
                      />
                    </Grid>
                  </Grid>

                  <Typography variant="subtitle1" style={{ marginTop: 16 }}>
                    {i18n.t("crm.settings.stages")}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {i18n.t("crm.settings.stagesHint")}
                  </Typography>
                  {(draft.stages || []).map((stage, index) => (
                    <Grid
                      container
                      spacing={1}
                      alignItems="center"
                      key={stage.id}
                    >
                      <Grid item xs={12} sm={5}>
                        <TextField
                          value={stage.name}
                          onChange={e =>
                            setStage(stage.id, { name: e.target.value })
                          }
                          onBlur={() => saveStage(stage)}
                          variant="outlined"
                          margin="dense"
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={3} sm={2}>
                        <TextField
                          type="color"
                          value={stage.color || "#90A4AE"}
                          onChange={e =>
                            setStage(stage.id, { color: e.target.value })
                          }
                          onBlur={() => saveStage(stage)}
                          variant="outlined"
                          margin="dense"
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={5} sm={3}>
                        <FormControl
                          variant="outlined"
                          margin="dense"
                          fullWidth
                        >
                          <Select
                            value={stage.kind}
                            onChange={e => {
                              const updated = {
                                ...stage,
                                kind: e.target.value
                              };
                              setStage(stage.id, { kind: e.target.value });
                              saveStage(updated);
                            }}
                          >
                            {STAGE_KINDS.map(k => (
                              <MenuItem key={k} value={k}>
                                {stageKindLabel(k)}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={4} sm={2}>
                        <IconButton
                          size="small"
                          onClick={() => reorderStages(index, -1)}
                        >
                          <ArrowUpwardIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => reorderStages(index, 1)}
                        >
                          <ArrowDownwardIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => deleteStage(stage.id)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Grid>
                    </Grid>
                  ))}
                  <Grid container spacing={1} alignItems="center">
                    <Grid item xs={12} sm={5}>
                      <TextField
                        placeholder={i18n.t("crm.settings.newStage")}
                        value={newStage.name}
                        onChange={e =>
                          setNewStage(prev => ({
                            ...prev,
                            name: e.target.value
                          }))
                        }
                        variant="outlined"
                        margin="dense"
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <FormControl variant="outlined" margin="dense" fullWidth>
                        <Select
                          value={newStage.kind}
                          onChange={e =>
                            setNewStage(prev => ({
                              ...prev,
                              kind: e.target.value
                            }))
                          }
                        >
                          {STAGE_KINDS.map(k => (
                            <MenuItem key={k} value={k}>
                              {stageKindLabel(k)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <Button
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={addStage}
                        disabled={!newStage.name.trim()}
                      >
                        {i18n.t("crm.settings.addStage")}
                      </Button>
                    </Grid>
                  </Grid>

                  <Typography variant="subtitle1" style={{ marginTop: 16 }}>
                    {i18n.t("crm.settings.customFields")}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {i18n.t("crm.settings.customFieldsHint")}
                  </Typography>
                  {(draft.customFields || []).map((field, index) => (
                    <Grid
                      container
                      spacing={1}
                      alignItems="center"
                      key={`${field.key || "novo"}-${index}`}
                    >
                      <Grid item xs={12} sm={4}>
                        <TextField
                          placeholder={i18n.t("crm.settings.fieldLabel")}
                          value={field.label}
                          onChange={e =>
                            setFieldRow(index, { label: e.target.value })
                          }
                          variant="outlined"
                          margin="dense"
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={6} sm={2}>
                        <FormControl
                          variant="outlined"
                          margin="dense"
                          fullWidth
                        >
                          <Select
                            value={field.type}
                            onChange={e =>
                              setFieldRow(index, { type: e.target.value })
                            }
                          >
                            {FIELD_TYPES.map(t => (
                              <MenuItem key={t} value={t}>
                                {i18n.t(`crm.fieldTypes.${t}`)}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={6} sm={5}>
                        {field.type === "select" && (
                          <TextField
                            placeholder={i18n.t("crm.settings.fieldOptions")}
                            value={field.optionsText || ""}
                            onChange={e =>
                              setFieldRow(index, {
                                optionsText: e.target.value
                              })
                            }
                            variant="outlined"
                            margin="dense"
                            fullWidth
                          />
                        )}
                      </Grid>
                      <Grid item xs={12} sm={1}>
                        <IconButton
                          size="small"
                          onClick={() =>
                            setDraft(prev => ({
                              ...prev,
                              customFields: prev.customFields.filter(
                                (_, i) => i !== index
                              )
                            }))
                          }
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Grid>
                    </Grid>
                  ))}
                  <Button
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={() =>
                      setDraft(prev => ({
                        ...prev,
                        customFields: [
                          ...(prev.customFields || []),
                          { key: "", label: "", type: "text", optionsText: "" }
                        ]
                      }))
                    }
                  >
                    {i18n.t("crm.settings.addField")}
                  </Button>

                  <Typography variant="subtitle1" style={{ marginTop: 16 }}>
                    {i18n.t("crm.settings.lostReasons")}
                  </Typography>
                  <TextField
                    helperText={i18n.t("crm.settings.lostReasonsHint")}
                    value={draft.lostReasonsText}
                    onChange={e =>
                      setDraft(prev => ({
                        ...prev,
                        lostReasonsText: e.target.value
                      }))
                    }
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    multiline
                    minRows={3}
                  />
                </>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          {draft && (
            <Button
              onClick={() => setConfirmDelete(true)}
              style={{ color: "#C62828", marginRight: "auto" }}
            >
              {i18n.t("crm.settings.deletePipeline")}
            </Button>
          )}
          <Button onClick={onClose} color="secondary" variant="outlined">
            {i18n.t("crm.common.close")}
          </Button>
          {draft && (
            <Button onClick={savePipeline} color="primary" variant="contained">
              {i18n.t("crm.settings.savePipeline")}
            </Button>
          )}
        </DialogActions>
      </Dialog>
      <ConfirmationModal
        title={i18n.t("crm.settings.deletePipelineTitle")}
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={deletePipeline}
      >
        {i18n.t("crm.settings.deletePipelineMessage")}
      </ConfirmationModal>
    </>
  );
};

export default PipelineSettingsModal;
