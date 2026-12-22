import React, { useContext, useEffect, useMemo, useState } from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";
import { ContactSelect } from "../ContactSelect";
import ConfirmationModal from "../ConfirmationModal";
import LostReasonDialog from "./LostReasonDialog";
import { DEAL_SOURCES, sourceLabel, formatDateTime } from "./utils";

const emptyForm = {
  pipelineId: "",
  stageId: "",
  contactId: null,
  title: "",
  value: "",
  userId: "",
  source: "manual",
  expectedCloseAt: "",
  notes: "",
  customFields: {}
};

/** Texto de um evento do histórico do negócio. */
export const describeEvent = ev => {
  const d = ev.data || {};
  switch (ev.type) {
    case "created":
      return i18n.t("crm.events.created", { stage: d.stageName || "" });
    case "stage_changed":
      return (
        i18n.t("crm.events.stageChanged", {
          from: d.fromStageName || "-",
          to: d.toStageName || "-"
        }) + (d.pipelineName ? ` (${d.pipelineName})` : "")
      );
    case "won":
      return i18n.t("crm.events.won");
    case "lost":
      return i18n.t("crm.events.lost", { reason: d.reason || "-" });
    case "reopened":
      return i18n.t("crm.events.reopened");
    case "assigned":
      return d.userName
        ? i18n.t("crm.events.assigned", { user: d.userName })
        : i18n.t("crm.events.unassigned");
    case "updated":
      return i18n.t("crm.events.updated", {
        fields: (d.fields || []).join(", ")
      });
    case "note":
      return d.text || "";
    default:
      return ev.type;
  }
};

const DealModal = ({ open, onClose, dealId, initialValues, onSaved }) => {
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const canDelete = can(user, "deals.delete");
  // Só quem redistribui troca o responsável; o vendedor fica com o que é dele.
  const canReassign = can(user, "team.reassign");

  const [tab, setTab] = useState(0);
  const [pipelines, setPipelines] = useState([]);
  const [users, setUsers] = useState([]);
  const [deal, setDeal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [events, setEvents] = useState([]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [lostOpen, setLostOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadEvents = async id => {
    try {
      const { data } = await api.get(`/crm/deals/${id}/events`);
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      toastError(err);
    }
  };

  useEffect(() => {
    if (!open) return;
    setTab(0);
    setNote("");
    setDeal(null);
    setEvents([]);
    let active = true;
    (async () => {
      try {
        const [{ data: pipes }, { data: userList }] = await Promise.all([
          api.get("/crm/pipelines"),
          api.get("/users/list")
        ]);
        if (!active) return;
        setPipelines(Array.isArray(pipes) ? pipes : []);
        setUsers(Array.isArray(userList) ? userList : []);

        if (dealId) {
          const { data } = await api.get(`/crm/deals/${dealId}`);
          if (!active) return;
          setDeal(data);
          setForm({
            pipelineId: data.pipelineId,
            stageId: data.stageId,
            contactId: data.contactId,
            title: data.title || "",
            value:
              data.value !== null && data.value !== undefined
                ? String(Number(data.value))
                : "",
            userId: data.userId || "",
            source: data.source || "manual",
            expectedCloseAt: data.expectedCloseAt || "",
            notes: data.notes || "",
            customFields: data.customFields || {}
          });
          loadEvents(dealId);
        } else {
          const first = (pipes || [])[0];
          const pipelineId = initialValues?.pipelineId || first?.id || "";
          const pipe = (pipes || []).find(p => p.id === pipelineId) || first;
          const firstOpen = (pipe?.stages || []).find(s => s.kind === "open");
          setForm({
            ...emptyForm,
            pipelineId,
            stageId: initialValues?.stageId || firstOpen?.id || "",
            contactId: initialValues?.contactId || null,
            title: initialValues?.contactName || "",
            userId: user?.id || "",
            source: initialValues?.ticketId ? "conversa" : "manual"
          });
        }
      } catch (err) {
        toastError(err);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, dealId]);

  const pipeline = useMemo(
    () => pipelines.find(p => p.id === Number(form.pipelineId)),
    [pipelines, form.pipelineId]
  );
  const stages = pipeline?.stages || [];
  const targetStage = stages.find(s => s.id === Number(form.stageId));

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const setField = (key, value) =>
    setForm(prev => ({
      ...prev,
      customFields: { ...(prev.customFields || {}), [key]: value }
    }));

  const handlePipelineChange = pipelineId => {
    const pipe = pipelines.find(p => p.id === Number(pipelineId));
    const firstOpen = (pipe?.stages || []).find(s => s.kind === "open");
    setForm(prev => ({
      ...prev,
      pipelineId,
      stageId: firstOpen?.id || "",
      customFields: {}
    }));
  };

  const payload = () => ({
    title: form.title,
    value: form.value,
    userId: form.userId || null,
    source: form.source,
    expectedCloseAt: form.expectedCloseAt || null,
    notes: form.notes,
    customFields: form.customFields
  });

  const doSave = async lostReason => {
    setSaving(true);
    try {
      let saved;
      if (!dealId) {
        const { data } = await api.post("/crm/deals", {
          ...payload(),
          pipelineId: form.pipelineId,
          stageId: form.stageId,
          contactId: form.contactId,
          ticketId: initialValues?.ticketId || null,
          lostReason: lostReason || null
        });
        saved = data;
      } else {
        // Move primeiro (pode trocar de funil); depois grava os dados, já
        // validados contra os campos extras do funil de destino.
        if (Number(form.stageId) !== deal?.stageId) {
          await api.put(`/crm/deals/${dealId}/move`, {
            stageId: form.stageId,
            index: 0,
            lostReason: lostReason || null
          });
        }
        const { data } = await api.put(`/crm/deals/${dealId}`, payload());
        saved = data;
      }
      toast.success(i18n.t("crm.deal.saved"));
      if (onSaved) onSaved(saved);
      onClose();
    } catch (err) {
      toastError(err);
    }
    setSaving(false);
  };

  const handleSave = () => {
    if (!form.contactId) {
      toast.error(i18n.t("crm.deal.contactRequired"));
      return;
    }
    if (!form.pipelineId || !form.stageId) {
      toast.error(i18n.t("crm.deal.stageRequired"));
      return;
    }
    const movingToLost =
      targetStage?.kind === "lost" &&
      (!dealId || Number(form.stageId) !== deal?.stageId);
    if (movingToLost) {
      setLostOpen(true);
      return;
    }
    doSave(null);
  };

  const handleAddNote = async () => {
    if (!note.trim() || !dealId) return;
    try {
      await api.post(`/crm/deals/${dealId}/notes`, { text: note });
      setNote("");
      loadEvents(dealId);
    } catch (err) {
      toastError(err);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/crm/deals/${dealId}`);
      toast.success(i18n.t("crm.deal.deleted"));
      if (onSaved) onSaved(null);
      onClose();
    } catch (err) {
      toastError(err);
    }
  };

  const renderCustomField = field => {
    const value = form.customFields?.[field.key] ?? "";
    if (field.type === "select") {
      return (
        <FormControl variant="outlined" margin="dense" fullWidth>
          <InputLabel>{field.label}</InputLabel>
          <Select
            value={value}
            onChange={e => setField(field.key, e.target.value)}
            label={field.label}
          >
            <MenuItem value="">
              <em>-</em>
            </MenuItem>
            {(field.options || []).map(o => (
              <MenuItem key={o} value={o}>
                {o}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }
    return (
      <TextField
        label={field.label}
        value={value}
        onChange={e => setField(field.key, e.target.value)}
        type={
          field.type === "date"
            ? "date"
            : field.type === "number"
              ? "number"
              : "text"
        }
        InputLabelProps={field.type === "date" ? { shrink: true } : undefined}
        variant="outlined"
        margin="dense"
        fullWidth
      />
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>
          {dealId ? i18n.t("crm.deal.editTitle") : i18n.t("crm.deal.addTitle")}
          {deal?.contact && (
            <Typography variant="body2" color="textSecondary">
              {deal.contact.name} · {deal.contact.number}
            </Typography>
          )}
        </DialogTitle>
        {dealId && (
          <Tabs
            value={tab}
            onChange={(e, v) => setTab(v)}
            indicatorColor="primary"
            textColor="primary"
            style={{ paddingLeft: 16 }}
          >
            <Tab label={i18n.t("crm.deal.tabData")} />
            <Tab label={i18n.t("crm.deal.tabHistory")} />
          </Tabs>
        )}
        <DialogContent dividers>
          {tab === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl variant="outlined" margin="dense" fullWidth>
                  <InputLabel>{i18n.t("crm.deal.pipeline")}</InputLabel>
                  <Select
                    value={form.pipelineId}
                    onChange={e => handlePipelineChange(e.target.value)}
                    label={i18n.t("crm.deal.pipeline")}
                  >
                    {pipelines.map(p => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl variant="outlined" margin="dense" fullWidth>
                  <InputLabel>{i18n.t("crm.deal.stage")}</InputLabel>
                  <Select
                    value={form.stageId}
                    onChange={e => set("stageId", e.target.value)}
                    label={i18n.t("crm.deal.stage")}
                  >
                    {stages.map(s => (
                      <MenuItem key={s.id} value={s.id}>
                        {s.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                {dealId || initialValues?.contactId ? (
                  <TextField
                    label={i18n.t("crm.deal.contact")}
                    value={
                      deal?.contact
                        ? `${deal.contact.name} (${deal.contact.number})`
                        : initialValues?.contactName || ""
                    }
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    disabled
                  />
                ) : (
                  <ContactSelect
                    label={i18n.t("crm.deal.contact")}
                    margin="dense"
                    onSelected={contactId => set("contactId", contactId)}
                  />
                )}
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label={i18n.t("crm.deal.title")}
                  value={form.title}
                  onChange={e => set("title", e.target.value)}
                  placeholder={i18n.t("crm.deal.titlePlaceholder")}
                  variant="outlined"
                  margin="dense"
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label={i18n.t("crm.deal.value")}
                  value={form.value}
                  onChange={e => set("value", e.target.value)}
                  inputProps={{ inputMode: "decimal" }}
                  placeholder="0,00"
                  variant="outlined"
                  margin="dense"
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl variant="outlined" margin="dense" fullWidth>
                  <InputLabel>{i18n.t("crm.deal.owner")}</InputLabel>
                  <Select
                    value={form.userId}
                    disabled={!canReassign}
                    onChange={e => set("userId", e.target.value)}
                    label={i18n.t("crm.deal.owner")}
                  >
                    <MenuItem value="">
                      <em>{i18n.t("crm.deal.noOwner")}</em>
                    </MenuItem>
                    {users.map(u => (
                      <MenuItem key={u.id} value={u.id}>
                        {u.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl variant="outlined" margin="dense" fullWidth>
                  <InputLabel>{i18n.t("crm.deal.source")}</InputLabel>
                  <Select
                    value={form.source}
                    onChange={e => set("source", e.target.value)}
                    label={i18n.t("crm.deal.source")}
                  >
                    {DEAL_SOURCES.map(s => (
                      <MenuItem key={s} value={s}>
                        {sourceLabel(s)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label={i18n.t("crm.deal.expectedClose")}
                  type="date"
                  value={form.expectedCloseAt || ""}
                  onChange={e => set("expectedCloseAt", e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                  margin="dense"
                  fullWidth
                />
              </Grid>
              {deal?.status === "lost" && deal?.lostReason && (
                <Grid item xs={12} sm={8}>
                  <TextField
                    label={i18n.t("crm.deal.lostReason")}
                    value={deal.lostReason}
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    disabled
                  />
                </Grid>
              )}

              {(pipeline?.customFields || []).length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="textSecondary">
                    {i18n.t("crm.deal.customFields", {
                      pipeline: pipeline.name
                    })}
                  </Typography>
                </Grid>
              )}
              {(pipeline?.customFields || []).map(field => (
                <Grid item xs={12} sm={6} md={4} key={field.key}>
                  {renderCustomField(field)}
                </Grid>
              ))}

              <Grid item xs={12}>
                <TextField
                  label={i18n.t("crm.deal.notes")}
                  value={form.notes}
                  onChange={e => set("notes", e.target.value)}
                  variant="outlined"
                  margin="dense"
                  fullWidth
                  multiline
                  minRows={3}
                />
              </Grid>
            </Grid>
          )}

          {tab === 1 && (
            <Box>
              <Box style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <TextField
                  label={i18n.t("crm.deal.addNote")}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  variant="outlined"
                  margin="dense"
                  fullWidth
                  multiline
                />
                <Button
                  color="primary"
                  variant="contained"
                  onClick={handleAddNote}
                  disabled={!note.trim()}
                  style={{ alignSelf: "center" }}
                >
                  {i18n.t("crm.deal.saveNote")}
                </Button>
              </Box>
              {events.length === 0 && (
                <Typography color="textSecondary">
                  {i18n.t("crm.deal.noHistory")}
                </Typography>
              )}
              {events.map(ev => (
                <Box
                  key={ev.id}
                  style={{
                    borderLeft: `3px solid ${
                      ev.type === "won"
                        ? "#2E7D32"
                        : ev.type === "lost"
                          ? "#C62828"
                          : ev.type === "note"
                            ? "#FFB300"
                            : "#90A4AE"
                    }`,
                    padding: "4px 10px",
                    marginBottom: 8
                  }}
                >
                  <Typography
                    variant="body2"
                    style={{ whiteSpace: "pre-wrap" }}
                  >
                    {describeEvent(ev)}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {formatDateTime(ev.createdAt)}
                    {ev.user?.name ? ` · ${ev.user.name}` : ""}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {dealId && canDelete && (
            <Button
              onClick={() => setConfirmDelete(true)}
              style={{ color: "#C62828", marginRight: "auto" }}
            >
              {i18n.t("crm.common.delete")}
            </Button>
          )}
          {deal?.ticket?.uuid && (
            <Button
              color="primary"
              onClick={() => {
                onClose();
                history.push(`/tickets/${deal.ticket.uuid}`);
              }}
            >
              {i18n.t("crm.deal.openTicket")}
            </Button>
          )}
          <Button
            onClick={onClose}
            color="secondary"
            variant="outlined"
            disabled={saving}
          >
            {i18n.t("crm.common.cancel")}
          </Button>
          {tab === 0 && (
            <Button
              onClick={handleSave}
              color="primary"
              variant="contained"
              disabled={saving}
            >
              {saving ? (
                <CircularProgress size={22} />
              ) : (
                i18n.t("crm.common.save")
              )}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <LostReasonDialog
        open={lostOpen}
        reasons={pipeline?.lostReasons}
        onCancel={() => setLostOpen(false)}
        onConfirm={reason => {
          setLostOpen(false);
          doSave(reason);
        }}
      />
      <ConfirmationModal
        title={i18n.t("crm.deal.deleteTitle")}
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      >
        {i18n.t("crm.deal.deleteMessage")}
      </ConfirmationModal>
    </>
  );
};

export default DealModal;
