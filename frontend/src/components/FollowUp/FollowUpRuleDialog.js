import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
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
  FormControlLabel,
  Grid,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import SendWindowEditor, { defaultSendWindow } from "./SendWindowEditor";

const t = (k, o) =>
  i18n.t(`followUp.${k}`, { ...o, interpolation: { escapeValue: false } });

export const TRIGGERS = ["new_lead", "stale_deal", "no_reply", "agent_task"];
const VARS = ["{primeiro_nome}", "{nome}", "{veiculo}", "{vendedor}"];
const DEFAULT_DELAY = {
  new_lead: 30,
  stale_deal: 3 * 1440,
  no_reply: 1440,
  agent_task: 0
};

const useStyles = makeStyles(theme => ({
  section: {
    marginTop: theme.spacing(2),
    paddingTop: theme.spacing(1.5),
    borderTop: `1px solid ${theme.palette.divider}`
  },
  sectionTitle: { fontWeight: 700 },
  hint: { display: "block", marginBottom: theme.spacing(1) },
  preview: {
    padding: theme.spacing(1),
    borderRadius: 6,
    background: theme.palette.type === "dark" ? "#1f2a24" : "#e7f6ec",
    whiteSpace: "pre-wrap",
    fontSize: 13,
    marginTop: theme.spacing(1)
  },
  varChip: { marginRight: 4, marginTop: 4, cursor: "pointer" }
}));

const splitDelay = minutes => {
  const m = Number(minutes) || 0;
  if (m && m % 1440 === 0) return { value: m / 1440, unit: "days" };
  if (m && m % 60 === 0) return { value: m / 60, unit: "hours" };
  return { value: m, unit: "minutes" };
};
const UNIT_MIN = { minutes: 1, hours: 60, days: 1440 };

const fill = (text, params) =>
  String(text || "").replace(/\{\{\s*(\d+)\s*\}\}/g, (m, n) => {
    const v = params[Number(n) - 1];
    return v ? v : m;
  });

const FollowUpRuleDialog = ({
  open,
  rule,
  trigger,
  options,
  onClose,
  onSaved
}) => {
  const classes = useStyles();
  const [form, setForm] = useState(null);
  const [templates, setTemplates] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const tr = rule?.trigger || trigger || "new_lead";
    const d = splitDelay(rule ? rule.delayMinutes : DEFAULT_DELAY[tr]);
    const iv = Number(rule?.minIntervalHours || 48);
    setForm({
      name: rule?.name || t(`triggers.${tr}.name`),
      trigger: tr,
      agentId:
        rule?.agentId || options?.agents?.find(a => a.isActive)?.id || "",
      whatsappId: rule?.whatsappId || "",
      pipelineId: rule?.pipelineId || "",
      stageIds: rule?.stageIds || [],
      queueIds: rule?.queueIds || [],
      delayValue: d.value,
      delayUnit: d.unit,
      goal: rule?.goal || "",
      templateName: rule?.templateName || "",
      templateLanguage: rule?.templateLanguage || "pt_BR",
      templateParams: rule?.templateParams || [],
      maxAttempts: rule?.maxAttempts || 3,
      intervalValue: iv % 24 === 0 ? iv / 24 : iv,
      intervalUnit: iv % 24 === 0 ? "days" : "hours",
      dailyLimit: rule?.dailyLimit || 200,
      sendWindow: rule?.sendWindow || defaultSendWindow(),
      notifyOwner: rule ? !!rule.notifyOwner : true,
      isActive: rule ? !!rule.isActive : false
    });
  }, [open, rule, trigger, options]);

  // Templates aprovados: da conexão da regra (se oficial) ou da primeira oficial.
  const templateConnId = useMemo(() => {
    const official = (options?.connections || []).filter(
      c => c.channel === "whatsapp_oficial"
    );
    const chosen = official.find(c => c.id === Number(form?.whatsappId));
    return (chosen || official[0] || {}).id || null;
  }, [options, form?.whatsappId]);

  useEffect(() => {
    if (!open || !templateConnId) {
      setTemplates([]);
      return;
    }
    let alive = true;
    api
      .get(`/wa-api/${templateConnId}/templates`, {
        params: { onlyApproved: 1 }
      })
      .then(
        ({ data }) => alive && setTemplates(Array.isArray(data) ? data : [])
      )
      .catch(() => alive && setTemplates([]));
    return () => {
      alive = false;
    };
  }, [open, templateConnId]);

  if (!form) return null;
  const set = patch => setForm(f => ({ ...f, ...patch }));
  const tr = form.trigger;
  const pipeline = (options?.pipelines || []).find(
    p => p.id === Number(form.pipelineId)
  );
  const tpl =
    (templates || []).find(
      x => x.name === form.templateName && x.language === form.templateLanguage
    ) || (templates || []).find(x => x.name === form.templateName);
  const nVars = tpl
    ? Number(tpl.variablesCount) || 0
    : form.templateParams.length;
  const params = Array.from(
    { length: nVars },
    (_, i) => form.templateParams[i] || ""
  );
  const selectedConn = (options?.connections || []).find(
    c => c.id === Number(form.whatsappId)
  );

  const save = async () => {
    setSaving(true);
    try {
      const body = {
        name: form.name,
        trigger: form.trigger,
        agentId: form.agentId || null,
        whatsappId: form.whatsappId || null,
        pipelineId: form.pipelineId || null,
        stageIds: form.pipelineId ? form.stageIds : [],
        queueIds: form.queueIds,
        delayMinutes:
          tr === "agent_task"
            ? 0
            : Math.round(
                Number(form.delayValue || 0) * UNIT_MIN[form.delayUnit]
              ),
        goal: form.goal,
        templateName: form.templateName || null,
        templateLanguage: form.templateLanguage || "pt_BR",
        templateParams: form.templateName ? params : [],
        maxAttempts: Number(form.maxAttempts),
        minIntervalHours:
          Number(form.intervalValue) * (form.intervalUnit === "days" ? 24 : 1),
        dailyLimit: Number(form.dailyLimit),
        sendWindow: form.sendWindow,
        notifyOwner: form.notifyOwner,
        isActive: form.isActive
      };
      const { data } = rule
        ? await api.put(`/followup/rules/${rule.id}`, body)
        : await api.post("/followup/rules", body);
      toast.success(t("saved"));
      onSaved(data);
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {rule ? t("editTitle") : t("newTitle")} · {t(`triggers.${tr}.name`)}
      </DialogTitle>
      <DialogContent dividers data-testid="followup-rule-dialog">
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {t(`triggers.${tr}.desc`)}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={7}>
            <TextField
              label={t("f.name")}
              value={form.name}
              onChange={e => set({ name: e.target.value })}
              variant="outlined"
              margin="dense"
              fullWidth
              inputProps={{ "data-testid": "fu-name" }}
            />
          </Grid>
          <Grid item xs={12} sm={5}>
            <FormControl variant="outlined" margin="dense" fullWidth>
              <InputLabel>{t("f.agent")}</InputLabel>
              <Select
                value={form.agentId}
                label={t("f.agent")}
                onChange={e => set({ agentId: e.target.value })}
                data-testid="fu-agent"
              >
                {(options?.agents || []).map(a => (
                  <MenuItem key={a.id} value={a.id}>
                    {a.name}
                    {!a.isActive ? ` (${t("inactive")})` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        <FormControlLabel
          control={
            <Switch
              color="primary"
              checked={form.isActive}
              onChange={e => set({ isActive: e.target.checked })}
              inputProps={{ "data-testid": "fu-active" }}
            />
          }
          label={t("f.active")}
        />

        {tr !== "agent_task" && (
          <div className={classes.section}>
            <Typography className={classes.sectionTitle}>
              {t("s.when")}
            </Typography>
            <Box display="flex" alignItems="center" style={{ gap: 8 }}>
              <Typography variant="body2">
                {t(`triggers.${tr}.delayLabel`)}
              </Typography>
              <TextField
                type="number"
                value={form.delayValue}
                onChange={e => set({ delayValue: e.target.value })}
                variant="outlined"
                margin="dense"
                style={{ width: 100 }}
                inputProps={{ min: 1, "data-testid": "fu-delay" }}
              />
              <Select
                value={form.delayUnit}
                onChange={e => set({ delayUnit: e.target.value })}
              >
                {["minutes", "hours", "days"].map(u => (
                  <MenuItem key={u} value={u}>
                    {t(`units.${u}`)}
                  </MenuItem>
                ))}
              </Select>
            </Box>
          </div>
        )}

        <div className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("s.where")}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl variant="outlined" margin="dense" fullWidth>
                <InputLabel shrink>{t("f.connection")}</InputLabel>
                <Select
                  value={form.whatsappId}
                  label={t("f.connection")}
                  notched
                  displayEmpty
                  renderValue={v =>
                    v
                      ? (options?.connections || []).find(c => c.id === v)
                          ?.name || v
                      : t("f.connectionAuto")
                  }
                  onChange={e => set({ whatsappId: e.target.value })}
                >
                  <MenuItem value="">
                    <em>{t("f.connectionAuto")}</em>
                  </MenuItem>
                  {(options?.connections || []).map(c => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name}
                      {c.channel === "whatsapp_oficial"
                        ? ` (${t("official")})`
                        : " (QR)"}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            {(tr === "new_lead" || tr === "no_reply") && (
              <Grid item xs={12} sm={6}>
                <FormControl variant="outlined" margin="dense" fullWidth>
                  <InputLabel shrink>{t("f.queues")}</InputLabel>
                  <Select
                    multiple
                    value={form.queueIds}
                    label={t("f.queues")}
                    notched
                    onChange={e => set({ queueIds: e.target.value })}
                    renderValue={sel =>
                      sel.length
                        ? (options?.queues || [])
                            .filter(q => sel.includes(q.id))
                            .map(q => q.name)
                            .join(", ")
                        : t("f.allQueues")
                    }
                    displayEmpty
                  >
                    {(options?.queues || []).map(q => (
                      <MenuItem key={q.id} value={q.id}>
                        <Checkbox
                          size="small"
                          checked={form.queueIds.includes(q.id)}
                        />
                        <ListItemText primary={q.name} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
            {tr !== "agent_task" && (
              <>
                <Grid item xs={12} sm={6}>
                  <FormControl variant="outlined" margin="dense" fullWidth>
                    <InputLabel shrink>
                      {tr === "stale_deal"
                        ? t("f.pipelineRequired")
                        : t("f.pipeline")}
                    </InputLabel>
                    <Select
                      value={form.pipelineId}
                      label={
                        tr === "stale_deal"
                          ? t("f.pipelineRequired")
                          : t("f.pipeline")
                      }
                      notched
                      displayEmpty
                      renderValue={v =>
                        v
                          ? (options?.pipelines || []).find(p => p.id === v)
                              ?.name || v
                          : tr === "stale_deal"
                            ? ""
                            : t("f.anyPipeline")
                      }
                      onChange={e =>
                        set({ pipelineId: e.target.value, stageIds: [] })
                      }
                      data-testid="fu-pipeline"
                    >
                      {tr !== "stale_deal" && (
                        <MenuItem value="">
                          <em>{t("f.anyPipeline")}</em>
                        </MenuItem>
                      )}
                      {(options?.pipelines || []).map(p => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                {pipeline && (
                  <Grid item xs={12} sm={6}>
                    <FormControl variant="outlined" margin="dense" fullWidth>
                      <InputLabel shrink>{t("f.stages")}</InputLabel>
                      <Select
                        multiple
                        value={form.stageIds}
                        label={t("f.stages")}
                        notched
                        onChange={e => set({ stageIds: e.target.value })}
                        renderValue={sel =>
                          sel.length
                            ? pipeline.stages
                                .filter(s => sel.includes(s.id))
                                .map(s => s.name)
                                .join(", ")
                            : t("f.allStages")
                        }
                        displayEmpty
                      >
                        {pipeline.stages.map(s => (
                          <MenuItem key={s.id} value={s.id}>
                            <Checkbox
                              size="small"
                              checked={form.stageIds.includes(s.id)}
                            />
                            <ListItemText primary={s.name} />
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                )}
              </>
            )}
          </Grid>
          {tr === "no_reply" && (
            <Typography
              variant="caption"
              color="textSecondary"
              className={classes.hint}
            >
              {t("noReplyHint")}
            </Typography>
          )}
        </div>

        <div className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("s.goal")}
          </Typography>
          <TextField
            value={form.goal}
            onChange={e => set({ goal: e.target.value })}
            placeholder={t(`triggers.${tr}.goalPlaceholder`)}
            variant="outlined"
            margin="dense"
            fullWidth
            multiline
            minRows={2}
            inputProps={{ "data-testid": "fu-goal" }}
          />
          <Typography variant="caption" color="textSecondary">
            {t("goalHint")}
          </Typography>
        </div>

        <div className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("s.template")}
          </Typography>
          <Typography
            variant="caption"
            color="textSecondary"
            className={classes.hint}
          >
            {selectedConn && selectedConn.channel !== "whatsapp_oficial"
              ? t("templateQrHint")
              : t("templateHint")}
          </Typography>
          {templateConnId ? (
            <>
              <FormControl variant="outlined" margin="dense" fullWidth>
                <InputLabel shrink>{t("f.template")}</InputLabel>
                <Select
                  value={
                    form.templateName
                      ? `${form.templateName}|${form.templateLanguage}`
                      : ""
                  }
                  label={t("f.template")}
                  notched
                  displayEmpty
                  renderValue={v =>
                    v ? String(v).replace("|", " (") + ")" : t("f.noTemplate")
                  }
                  onChange={e => {
                    const [name, language] = String(e.target.value || "").split(
                      "|"
                    );
                    set({
                      templateName: name || "",
                      templateLanguage: language || "pt_BR"
                    });
                  }}
                  data-testid="fu-template"
                >
                  <MenuItem value="">
                    <em>{t("f.noTemplate")}</em>
                  </MenuItem>
                  {form.templateName && !tpl && (
                    <MenuItem
                      value={`${form.templateName}|${form.templateLanguage}`}
                    >
                      {form.templateName} ({form.templateLanguage})
                    </MenuItem>
                  )}
                  {(templates || []).map(x => (
                    <MenuItem
                      key={`${x.name}|${x.language}`}
                      value={`${x.name}|${x.language}`}
                    >
                      {x.name} ({x.language})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {form.templateName &&
                params.map((p, i) => (
                  <Box key={i}>
                    <TextField
                      label={t("f.param", { n: i + 1 })}
                      value={p}
                      onChange={e => {
                        const next = params.slice();
                        next[i] = e.target.value;
                        set({ templateParams: next });
                      }}
                      variant="outlined"
                      margin="dense"
                      fullWidth
                      inputProps={{ "data-testid": `fu-param-${i}` }}
                    />
                    {VARS.map(v => (
                      <Chip
                        key={v}
                        size="small"
                        label={v}
                        className={classes.varChip}
                        onClick={() => {
                          const next = params.slice();
                          next[i] = `${next[i] || ""}${v}`;
                          set({ templateParams: next });
                        }}
                      />
                    ))}
                  </Box>
                ))}
              {tpl && (
                <div
                  className={classes.preview}
                  data-testid="fu-template-preview"
                >
                  {fill(tpl.bodyText, params)}
                </div>
              )}
            </>
          ) : (
            <Typography variant="body2" color="textSecondary">
              {t("noOfficial")}
            </Typography>
          )}
        </div>

        <div className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("s.limits")}
          </Typography>
          <Grid container spacing={2}>
            {tr !== "agent_task" && (
              <Grid item xs={12} sm={4}>
                <TextField
                  type="number"
                  label={t("f.maxAttempts")}
                  value={form.maxAttempts}
                  onChange={e => set({ maxAttempts: e.target.value })}
                  variant="outlined"
                  margin="dense"
                  fullWidth
                  inputProps={{ min: 1, max: 10, "data-testid": "fu-attempts" }}
                />
              </Grid>
            )}
            {tr !== "agent_task" && (
              <Grid item xs={12} sm={4}>
                <Box display="flex" alignItems="center" style={{ gap: 8 }}>
                  <TextField
                    type="number"
                    label={t("f.interval")}
                    value={form.intervalValue}
                    onChange={e => set({ intervalValue: e.target.value })}
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    inputProps={{ min: 1 }}
                  />
                  <Select
                    value={form.intervalUnit}
                    onChange={e => set({ intervalUnit: e.target.value })}
                  >
                    {["hours", "days"].map(u => (
                      <MenuItem key={u} value={u}>
                        {t(`units.${u}`)}
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
              </Grid>
            )}
            <Grid item xs={12} sm={4}>
              <TextField
                type="number"
                label={t("f.dailyLimit")}
                value={form.dailyLimit}
                onChange={e => set({ dailyLimit: e.target.value })}
                variant="outlined"
                margin="dense"
                fullWidth
                inputProps={{ min: 1, "data-testid": "fu-daily" }}
              />
            </Grid>
          </Grid>
          <Typography
            variant="caption"
            color="textSecondary"
            className={classes.hint}
          >
            {tr === "agent_task" ? t("taskLimitsHint") : t("limitsHint")}
          </Typography>
          <FormControlLabel
            control={
              <Switch
                color="primary"
                checked={form.notifyOwner}
                onChange={e => set({ notifyOwner: e.target.checked })}
              />
            }
            label={t("f.notifyOwner")}
          />
        </div>

        <div className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("s.window")}
          </Typography>
          <SendWindowEditor
            value={form.sendWindow}
            onChange={w => set({ sendWindow: w })}
          />
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("cancel")}</Button>
        <Button
          color="primary"
          variant="contained"
          disabled={saving}
          onClick={save}
          data-testid="fu-save"
        >
          {t("save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FollowUpRuleDialog;
