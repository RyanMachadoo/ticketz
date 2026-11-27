import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Box,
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
  InputLabel,
  ListItemText,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

// React já escapa o texto; sem escape do i18next (datas com "/" viravam &#x2F;)
const t = (k, o) =>
  i18n.t(`contents.modal.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0];
const today = () =>
  new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);

const empty = () => ({
  name: "",
  categoryId: "",
  channel: "official",
  whatsappId: "",
  templateName: "",
  language: "pt_BR",
  params: [],
  text: "",
  audience: {
    all: false,
    tagIds: [],
    excludeTagIds: [],
    deal: null,
    record: null
  },
  schedule: {
    mode: "once",
    date: today(),
    time: "10:00",
    weekdays: [1],
    dayOfMonth: 1,
    endDate: ""
  }
});

const Section = ({ title, children }) => (
  <Box mt={2}>
    <Typography variant="subtitle2" style={{ fontWeight: 600 }}>
      {title}
    </Typography>
    <Divider style={{ margin: "4px 0 8px" }} />
    {children}
  </Box>
);

const Multi = ({ label, value, options, onChange, disabled }) => (
  <FormControl variant="outlined" margin="dense" fullWidth disabled={disabled}>
    <InputLabel>{label}</InputLabel>
    <Select
      multiple
      label={label}
      value={value || []}
      onChange={e => onChange(e.target.value)}
      renderValue={sel =>
        sel
          .map(id => options.find(o => o.value === id)?.label)
          .filter(Boolean)
          .join(", ")
      }
    >
      {options.map(o => (
        <MenuItem key={o.value} value={o.value}>
          <Checkbox checked={(value || []).includes(o.value)} size="small" />
          <ListItemText primary={o.label} />
        </MenuItem>
      ))}
    </Select>
  </FormControl>
);

/** Criar/editar um conteúdo recorrente (fase 5). */
const ContentModal = ({ open, contentId, onClose, onSaved, lists }) => {
  const [form, setForm] = useState(empty());
  const [templates, setTemplates] = useState([]);
  const [preview, setPreview] = useState(null);
  const [testNumber, setTestNumber] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = form.status === "finished";

  useEffect(() => {
    if (!open) return;
    setPreview(null);
    setTestNumber("");
    if (!contentId) {
      setForm({ ...empty(), categoryId: lists.categories?.[0]?.id || "" });
      return;
    }
    api
      .get(`/contents/${contentId}`)
      .then(({ data }) => {
        const base = empty();
        setForm({
          ...base,
          ...data,
          whatsappId: data.whatsappId || "",
          params: data.params || [],
          audience: { ...base.audience, ...(data.audience || {}) },
          schedule: { ...base.schedule, ...(data.schedule || {}) }
        });
      })
      .catch(toastError);
  }, [open, contentId, lists.categories]);

  const conn = (lists.whatsapps || []).find(
    w => w.id === Number(form.whatsappId)
  );
  useEffect(() => {
    setTemplates([]);
    if (
      !open ||
      form.channel !== "official" ||
      !conn ||
      conn.channel !== "whatsapp_oficial"
    )
      return;
    api
      .get(`/wa-api/${conn.id}/templates`, { params: { onlyApproved: 1 } })
      .then(({ data }) => setTemplates(Array.isArray(data) ? data : []))
      .catch(() => setTemplates([]));
  }, [open, form.channel, conn]);

  const set = patch => setForm(f => ({ ...f, ...patch }));
  const setAud = patch => {
    setPreview(null);
    setForm(f => ({ ...f, audience: { ...f.audience, ...patch } }));
  };
  const setSch = patch =>
    setForm(f => ({ ...f, schedule: { ...f.schedule, ...patch } }));
  const pipelines = lists.pipelines || [];
  const stagesOf = id =>
    (pipelines.find(p => p.id === Number(id)) || {}).stages || [];
  const connOptions = (lists.whatsapps || []).filter(w =>
    form.channel === "official"
      ? w.channel === "whatsapp_oficial"
      : w.channel !== "whatsapp_oficial"
  );
  const tpl =
    templates.find(
      x => x.name === form.templateName && x.language === form.language
    ) || templates.find(x => x.name === form.templateName);

  const payload = () => ({
    name: form.name,
    categoryId: form.categoryId,
    channel: form.channel,
    whatsappId: form.whatsappId || null,
    templateName: form.templateName,
    language: form.language,
    params: form.params,
    text: form.text,
    audience: form.audience,
    schedule: form.schedule
  });

  const calc = async () => {
    try {
      const { data } = await api.post("/contents/audience/preview", {
        audience: form.audience
      });
      setPreview(data);
    } catch (err) {
      toastError(err);
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      if (contentId) await api.put(`/contents/${contentId}`, payload());
      else await api.post("/contents", payload());
      toast.success(i18n.t("contents.toasts.saved"));
      onSaved();
    } catch (err) {
      toastError(err);
    }
    setBusy(false);
  };

  const sendTest = async () => {
    setBusy(true);
    try {
      await api.put(`/contents/${contentId}`, payload());
      await api.post(`/contents/${contentId}/test`, { number: testNumber });
      toast.success(i18n.t("contents.toasts.testSent"));
    } catch (err) {
      const msg = String(err?.response?.data?.error || "");
      if (msg.startsWith("ERR_CONTENT_TEST_FAILED:")) {
        toast.error(
          `${i18n.t("backendErrors.ERR_CONTENT_TEST_FAILED")} ${msg.slice(24).trim()}`
        );
      } else toastError(err);
    }
    setBusy(false);
  };

  const a = form.audience;
  const s = form.schedule;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{contentId ? t("editTitle") : t("newTitle")}</DialogTitle>
      <DialogContent dividers>
        <Box style={{ display: "flex", gap: 8 }}>
          <TextField
            label={t("name")}
            value={form.name}
            onChange={e => set({ name: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            disabled={locked}
            inputProps={{ "data-testid": "content-name" }}
          />
          <FormControl
            variant="outlined"
            margin="dense"
            style={{ minWidth: 240 }}
            disabled={locked}
          >
            <InputLabel>{t("category")}</InputLabel>
            <Select
              label={t("category")}
              value={form.categoryId}
              onChange={e => set({ categoryId: e.target.value })}
            >
              {(lists.categories || [])
                .filter(c => c.isActive)
                .map(c => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </Box>

        <Section title={t("message")}>
          <RadioGroup
            row
            value={form.channel}
            onChange={e => set({ channel: e.target.value, whatsappId: "" })}
          >
            <FormControlLabel
              value="official"
              control={<Radio color="primary" />}
              label={t("channelOfficial")}
              disabled={locked}
            />
            <FormControlLabel
              value="baileys"
              control={<Radio color="primary" />}
              label={t("channelBaileys")}
              disabled={locked}
            />
          </RadioGroup>
          <Typography variant="caption" color="textSecondary" display="block">
            {form.channel === "official"
              ? t("channelOfficialHint")
              : t("channelBaileysHint")}
          </Typography>
          <FormControl
            variant="outlined"
            margin="dense"
            fullWidth
            disabled={locked}
          >
            <InputLabel>{t("connection")}</InputLabel>
            <Select
              label={t("connection")}
              value={form.whatsappId}
              onChange={e => set({ whatsappId: e.target.value })}
            >
              {connOptions.map(w => (
                <MenuItem key={w.id} value={w.id}>
                  {w.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {form.channel === "official" ? (
            <>
              <FormControl
                variant="outlined"
                margin="dense"
                fullWidth
                disabled={locked || !conn}
              >
                <InputLabel>{t("template")}</InputLabel>
                <Select
                  label={t("template")}
                  value={tpl ? `${tpl.name}|||${tpl.language}` : ""}
                  onChange={e => {
                    const [name, language] = e.target.value.split("|||");
                    const x = templates.find(
                      y => y.name === name && y.language === language
                    );
                    set({
                      templateName: name,
                      language,
                      params: Array.from(
                        { length: x?.variablesCount || 0 },
                        (_, i) =>
                          form.params[i] ?? (i === 0 ? "{primeiro_nome}" : "")
                      )
                    });
                  }}
                >
                  {templates.map(x => (
                    <MenuItem
                      key={`${x.name}|||${x.language}`}
                      value={`${x.name}|||${x.language}`}
                    >
                      {x.name} ({x.language}) · {x.category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {form.templateName && !tpl && (
                <Typography
                  variant="caption"
                  style={{ color: "#EF6C00" }}
                  display="block"
                >
                  {t("templateMissing", { name: form.templateName })}
                </Typography>
              )}
              {tpl?.bodyText && (
                <Box
                  style={{
                    background: "#F5F5F5",
                    borderRadius: 4,
                    padding: 8,
                    whiteSpace: "pre-wrap",
                    fontSize: 12
                  }}
                >
                  {tpl.bodyText}
                </Box>
              )}
              {(form.params || []).map((p, i) => (
                <TextField
                  key={`p${i}`}
                  label={`${t("variable")} {{${i + 1}}}`}
                  value={p}
                  disabled={locked}
                  onChange={e =>
                    set({
                      params: form.params.map((x, j) =>
                        j === i ? e.target.value : x
                      )
                    })
                  }
                  variant="outlined"
                  margin="dense"
                  fullWidth
                />
              ))}
            </>
          ) : (
            <TextField
              label={t("text")}
              value={form.text || ""}
              disabled={locked}
              onChange={e => set({ text: e.target.value })}
              variant="outlined"
              margin="dense"
              fullWidth
              multiline
              minRows={4}
            />
          )}
          <Typography variant="caption" color="textSecondary">
            {t("variablesHint")}
          </Typography>
        </Section>

        <Section title={t("audience")}>
          <FormControlLabel
            control={
              <Checkbox
                color="primary"
                checked={!!a.all}
                disabled={locked}
                onChange={e => setAud({ all: e.target.checked })}
              />
            }
            label={t("allContacts")}
          />
          <Box style={{ display: "flex", gap: 8 }}>
            <Multi
              label={t("tags")}
              value={a.tagIds}
              disabled={locked}
              options={(lists.tags || []).map(x => ({
                value: x.id,
                label: x.name
              }))}
              onChange={v => setAud({ tagIds: v })}
            />
            <Multi
              label={t("excludeTags")}
              value={a.excludeTagIds}
              disabled={locked}
              options={(lists.tags || []).map(x => ({
                value: x.id,
                label: x.name
              }))}
              onChange={v => setAud({ excludeTagIds: v })}
            />
          </Box>
          <Box style={{ display: "flex", gap: 8 }}>
            <FormControl
              variant="outlined"
              margin="dense"
              fullWidth
              disabled={locked}
            >
              <InputLabel>{t("pipeline")}</InputLabel>
              <Select
                label={t("pipeline")}
                value={a.deal?.pipelineId || ""}
                onChange={e =>
                  setAud({
                    deal: e.target.value
                      ? {
                          pipelineId: e.target.value,
                          stageIds: [],
                          status: "open"
                        }
                      : null
                  })
                }
              >
                <MenuItem value="">
                  <em>{t("noFilter")}</em>
                </MenuItem>
                {pipelines.map(p => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {a.deal && (
              <>
                <Multi
                  label={t("stages")}
                  value={a.deal.stageIds}
                  disabled={locked}
                  options={stagesOf(a.deal.pipelineId).map(x => ({
                    value: x.id,
                    label: x.name
                  }))}
                  onChange={v => setAud({ deal: { ...a.deal, stageIds: v } })}
                />
                <FormControl
                  variant="outlined"
                  margin="dense"
                  style={{ minWidth: 160 }}
                  disabled={locked}
                >
                  <InputLabel>{t("dealStatus")}</InputLabel>
                  <Select
                    label={t("dealStatus")}
                    value={a.deal.status || "open"}
                    onChange={e =>
                      setAud({ deal: { ...a.deal, status: e.target.value } })
                    }
                  >
                    {["open", "won", "lost", "any"].map(o => (
                      <MenuItem key={o} value={o}>
                        {t(`dealStatus_${o}`)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </>
            )}
          </Box>
          <Box style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <TextField
              label={t("recordKind")}
              value={a.record?.kind || ""}
              disabled={locked}
              onChange={e => {
                const kind = e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9_]/g, "");
                setAud({ record: kind ? { ...(a.record || {}), kind } : null });
              }}
              helperText={t("recordKindHint")}
              variant="outlined"
              margin="dense"
              style={{ minWidth: 180 }}
            />
            {a.record && (
              <>
                <FormControl
                  variant="outlined"
                  margin="dense"
                  style={{ minWidth: 180 }}
                  disabled={locked}
                >
                  <InputLabel>{t("recordSource")}</InputLabel>
                  <Select
                    label={t("recordSource")}
                    value={a.record.sourceKey || ""}
                    onChange={e =>
                      setAud({
                        record: { ...a.record, sourceKey: e.target.value }
                      })
                    }
                  >
                    <MenuItem value="">
                      <em>{t("anySource")}</em>
                    </MenuItem>
                    {(lists.sources || []).map(x => (
                      <MenuItem key={x.key} value={x.key}>
                        {x.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label={t("recordStatuses")}
                  value={a.record.statuses || ""}
                  disabled={locked}
                  onChange={e =>
                    setAud({
                      record: { ...a.record, statuses: e.target.value }
                    })
                  }
                  variant="outlined"
                  margin="dense"
                />
                <TextField
                  label={t("recordDays")}
                  type="number"
                  value={a.record.withinDays || ""}
                  disabled={locked}
                  onChange={e =>
                    setAud({
                      record: {
                        ...a.record,
                        withinDays: e.target.value
                          ? Number(e.target.value)
                          : undefined
                      }
                    })
                  }
                  variant="outlined"
                  margin="dense"
                  style={{ maxWidth: 150 }}
                />
              </>
            )}
          </Box>
          <Box
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              marginTop: 4
            }}
          >
            <Button
              size="small"
              variant="outlined"
              color="primary"
              onClick={calc}
              data-testid="calc-audience"
            >
              {t("calcAudience")}
            </Button>
            {preview && (
              <Typography variant="body2" data-testid="audience-total">
                <b>{preview.total.toLocaleString("pt-BR")}</b> {t("contacts")}
                {preview.sample?.length
                  ? ` · ${preview.sample
                      .map(x => x.name)
                      .slice(0, 4)
                      .join(", ")}${preview.total > 4 ? "…" : ""}`
                  : ""}
              </Typography>
            )}
          </Box>
          <Typography variant="caption" color="textSecondary" display="block">
            {t("audienceHint")}
          </Typography>
        </Section>

        <Section title={t("schedule")}>
          <Box
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap"
            }}
          >
            <FormControl
              variant="outlined"
              margin="dense"
              style={{ minWidth: 160 }}
              disabled={locked}
            >
              <InputLabel>{t("repeat")}</InputLabel>
              <Select
                label={t("repeat")}
                value={s.mode}
                onChange={e => setSch({ mode: e.target.value })}
              >
                {["once", "weekly", "monthly"].map(m => (
                  <MenuItem key={m} value={m}>
                    {t(`mode_${m}`)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              type="date"
              label={s.mode === "once" ? t("date") : t("startDate")}
              value={s.date || ""}
              disabled={locked}
              InputLabelProps={{ shrink: true }}
              onChange={e => setSch({ date: e.target.value })}
              variant="outlined"
              margin="dense"
            />
            <TextField
              type="time"
              label={t("time")}
              value={s.time || ""}
              disabled={locked}
              InputLabelProps={{ shrink: true }}
              onChange={e => setSch({ time: e.target.value })}
              variant="outlined"
              margin="dense"
            />
            {s.mode === "monthly" && (
              <TextField
                type="number"
                label={t("dayOfMonth")}
                value={s.dayOfMonth || 1}
                disabled={locked}
                inputProps={{ min: 1, max: 28 }}
                onChange={e => setSch({ dayOfMonth: Number(e.target.value) })}
                variant="outlined"
                margin="dense"
                style={{ maxWidth: 130 }}
              />
            )}
            {s.mode !== "once" && (
              <TextField
                type="date"
                label={t("endDate")}
                value={s.endDate || ""}
                disabled={locked}
                InputLabelProps={{ shrink: true }}
                onChange={e => setSch({ endDate: e.target.value })}
                variant="outlined"
                margin="dense"
              />
            )}
          </Box>
          {s.mode === "weekly" && (
            <Box style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {WEEKDAYS.map(d => {
                const on = (s.weekdays || []).includes(d);
                return (
                  <Chip
                    key={d}
                    label={i18n.t(`flows.days.${d}`)}
                    color={on ? "primary" : "default"}
                    clickable={!locked}
                    onClick={() =>
                      !locked &&
                      setSch({
                        weekdays: on
                          ? s.weekdays.filter(x => x !== d)
                          : [...(s.weekdays || []), d]
                      })
                    }
                  />
                );
              })}
            </Box>
          )}
          <Typography variant="caption" color="textSecondary" display="block">
            {t("scheduleHint")}
          </Typography>
        </Section>

        {contentId && !locked && (
          <Section title={t("test")}>
            <Box style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <TextField
                label={t("testNumber")}
                placeholder="5516999999999"
                value={testNumber}
                onChange={e => setTestNumber(e.target.value)}
                variant="outlined"
                margin="dense"
              />
              <Button
                variant="outlined"
                disabled={busy || testNumber.replace(/\D/g, "").length < 10}
                onClick={sendTest}
              >
                {t("sendTest")}
              </Button>
            </Box>
            <Typography variant="caption" color="textSecondary">
              {t("testHint")}
            </Typography>
          </Section>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{i18n.t("flows.buttons.cancel")}</Button>
        {!locked && (
          <Button
            color="primary"
            variant="contained"
            disabled={busy || !form.name.trim() || !form.categoryId}
            onClick={save}
          >
            {i18n.t("flows.buttons.save")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ContentModal;
