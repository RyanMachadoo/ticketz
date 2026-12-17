import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import ToggleButton from "@material-ui/lab/ToggleButton";
import ToggleButtonGroup from "@material-ui/lab/ToggleButtonGroup";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";
import ArrowDownwardIcon from "@material-ui/icons/ArrowDownward";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import AddIcon from "@material-ui/icons/Add";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import LockIcon from "@material-ui/icons/LockOutlined";
import WarningIcon from "@material-ui/icons/WarningRounded";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { getBackendURL } from "../../services/config";
import { i18n } from "../../translate/i18n";

/**
 * Construtor de formulários (17/12/2026, validado com o Ryan): destino
 * (fluxo), campos prontos + personalizados, aparência e publicação, com
 * prévia ao vivo igual ao que aparece no site.
 */

const t = (k, o) =>
  i18n.t(`integrationsHub.builder.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

const slug = s =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);

const PRESETS = {
  email: () => ({
    name: "email",
    type: "email",
    label: t("preset.email"),
    required: false,
    placeholder: "seu@email.com"
  }),
  modelo: () => ({
    name: "modelo",
    type: "select",
    label: t("preset.modelo"),
    required: false,
    options: []
  }),
  loja: () => ({
    name: "loja",
    type: "select",
    label: t("preset.loja"),
    required: false,
    options: []
  }),
  mensagem: () => ({
    name: "mensagem",
    type: "textarea",
    label: t("preset.mensagem"),
    required: false,
    placeholder: t("preset.mensagemPlaceholder")
  }),
  aceite: () => ({
    name: "aceite",
    type: "checkbox",
    label: t("preset.aceite"),
    required: true
  })
};
const CUSTOM_TYPES = ["text", "textarea", "select", "checkbox"];
const FIXED = ["nome", "telefone"];
const RADII = [0, 6, 12, 20];

const useStyles = makeStyles(theme => ({
  body: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 420px",
    gap: theme.spacing(2),
    minHeight: 560,
    [theme.breakpoints.down("sm")]: { gridTemplateColumns: "1fr" }
  },
  left: { minWidth: 0 },
  tabs: {
    borderBottom: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(2),
    "& .MuiTab-root": { minWidth: 0, textTransform: "none", fontWeight: 600 }
  },
  previewBox: {
    position: "sticky",
    top: 0,
    alignSelf: "start",
    maxHeight: "calc(100vh - 200px)",
    borderRadius: 12,
    border: `1px solid ${theme.palette.divider}`,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
    display: "flex",
    flexDirection: "column"
  },
  previewHead: {
    padding: theme.spacing(0.75, 1.5),
    fontSize: 12,
    fontWeight: 700,
    color: theme.palette.text.secondary,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper
  },
  iframe: { border: 0, width: "100%", flex: 1, minHeight: 520 },
  fieldRow: {
    display: "flex",
    gap: theme.spacing(1),
    alignItems: "flex-start",
    padding: theme.spacing(1, 1.25),
    marginBottom: theme.spacing(1),
    borderRadius: 10
  },
  fieldMain: { flex: 1, minWidth: 0 },
  typeChip: { height: 22, fontSize: 11, marginTop: 10 },
  varHint: {
    fontSize: 11.5,
    color: theme.palette.text.secondary,
    fontFamily: "monospace"
  },
  addBar: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    alignItems: "center",
    marginTop: theme.spacing(1)
  },
  status: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 13,
    marginTop: theme.spacing(1),
    "& svg": { fontSize: 18 }
  },
  okColor: { color: theme.palette.success.main },
  warnColor: { color: theme.palette.warning.dark },
  colorRow: { display: "flex", alignItems: "center", gap: theme.spacing(1) },
  colorInput: {
    width: 44,
    height: 40,
    padding: 0,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 8,
    background: "none",
    cursor: "pointer"
  },
  section: {
    fontWeight: 700,
    fontSize: 13,
    margin: theme.spacing(2, 0, 0.5)
  },
  hint: { fontSize: 12.5, color: theme.palette.text.secondary },
  toggle: {
    "& .MuiToggleButton-root": { textTransform: "none", padding: "4px 12px" }
  },
  soft: { backgroundColor: alpha(theme.palette.text.primary, 0.03) }
}));

const previewDoc = base => `<!doctype html><html><head><meta charset="utf-8">
<style>body{margin:0;padding:20px;background:#F3F4F6}</style></head><body>
<div id="r"></div>
<script src="${base}/public/forms/renderer.js"></script>
<script>
var handle = null;
window.addEventListener("message", function (e) {
  if (!e.data || e.data.type !== "lead-form-preview" || !window.LeadFormEmbed) return;
  if (!handle) handle = window.LeadFormEmbed.mount(document.getElementById("r"), e.data.cfg, { preview: true });
  else handle.update(e.data.cfg);
});
parent.postMessage({ type: "lead-form-preview-ready" }, "*");
</script></body></html>`;

const typeLabel = type => t(`type.${type}`);

const LeadFormEditor = ({ open, form, onClose, onSaved }) => {
  const classes = useStyles();
  const base = getBackendURL().replace(/\/$/, "");
  const [tab, setTab] = useState("dest");
  const [state, setState] = useState(null);
  const [flows, setFlows] = useState([]);
  const [saving, setSaving] = useState(false);
  const [originInput, setOriginInput] = useState("");
  const [customAnchor, setCustomAnchor] = useState(null);
  const iframeRef = useRef(null);
  const ready = useRef(false);

  useEffect(() => {
    if (!open) return;
    setTab("dest");
    ready.current = false;
    const cfg = form?.config || {};
    setState({
      id: form?.id,
      name: form?.name || "",
      isActive: form ? form.isActive : true,
      allowedOrigins: form?.allowedOrigins || [],
      redirectUrl: form?.redirectUrl || "",
      afterSubmit: form?.redirectUrl ? "redirect" : "message",
      eventKey: form?.eventKey || "",
      fieldMap: {
        telefone: (form?.fieldMap?.telefone || []).join(", "),
        nome: (form?.fieldMap?.nome || []).join(", "),
        email: (form?.fieldMap?.email || []).join(", ")
      },
      fields: (
        cfg.fields || [
          {
            name: "nome",
            type: "text",
            label: "Nome",
            required: true,
            placeholder: "Seu nome"
          },
          {
            name: "telefone",
            type: "tel",
            label: "WhatsApp",
            required: true,
            placeholder: "(16) 99999-9999"
          }
        ]
      ).map(f => ({ ...f, optionsText: (f.options || []).join("\n") })),
      appearance: {
        title: "Fale com a gente",
        subtitle: "Preencha e respondemos pelo WhatsApp.",
        buttonText: "Enviar",
        color: "#2563EB",
        radius: 12,
        theme: "light",
        successMessage:
          "Recebemos seus dados! Em breve falamos com você pelo WhatsApp.",
        ...(cfg.appearance || {})
      },
      flowId: cfg.flowId || ""
    });
    api
      .get("/lead-forms/flow-options")
      .then(({ data }) => setFlows(data))
      .catch(toastError);
  }, [open, form]);

  // configuração no formato do script do site (para a prévia)
  const previewCfg = useMemo(() => {
    if (!state) return null;
    return {
      endpoint: "",
      redirectUrl: null,
      appearance: state.appearance,
      fields: state.fields.map(f => ({
        name: f.name,
        type: f.type,
        label: f.label,
        required: f.required,
        placeholder: f.placeholder,
        options:
          f.type === "select"
            ? f.optionsText
                .split("\n")
                .map(o => o.trim())
                .filter(Boolean)
            : undefined
      }))
    };
  }, [state]);

  const sendPreview = () => {
    const win = iframeRef.current?.contentWindow;
    if (win && previewCfg)
      win.postMessage({ type: "lead-form-preview", cfg: previewCfg }, "*");
  };

  useEffect(() => {
    const onMsg = e => {
      if (
        e.data?.type === "lead-form-preview-ready" &&
        e.source === iframeRef.current?.contentWindow
      ) {
        ready.current = true;
        sendPreview();
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  });

  useEffect(() => {
    if (ready.current) sendPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewCfg]);

  if (!open || !state) return null;

  const set = patch => setState(s => ({ ...s, ...patch }));
  const setAppearance = patch =>
    setState(s => ({ ...s, appearance: { ...s.appearance, ...patch } }));
  const setField = (i, patch) =>
    setState(s => ({
      ...s,
      fields: s.fields.map((f, j) => {
        if (j !== i) return f;
        const next = { ...f, ...patch };
        if (f.custom && patch.label !== undefined)
          next.name = uniqueName(slug(patch.label) || "campo", s.fields, j);
        return next;
      })
    }));
  const uniqueName = (name, fields, skip) => {
    let n = name;
    let k = 2;
    const taken = new Set(fields.filter((f, j) => j !== skip).map(f => f.name));
    while (taken.has(n)) n = `${name}_${k++}`;
    return n;
  };
  const move = (i, dir) =>
    setState(s => {
      const list = [...s.fields];
      const j = i + dir;
      if (j < 0 || j >= list.length) return s;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...s, fields: list };
    });
  const removeField = i =>
    setState(s => ({ ...s, fields: s.fields.filter((_, j) => j !== i) }));
  const addPreset = key =>
    setState(s => ({
      ...s,
      fields: [...s.fields, { ...PRESETS[key](), optionsText: "" }]
    }));
  const addCustom = type => {
    setCustomAnchor(null);
    setState(s => {
      const label = t(`newField.${type}`);
      return {
        ...s,
        fields: [
          ...s.fields,
          {
            name: uniqueName(slug(label), s.fields),
            type,
            label,
            required: false,
            placeholder: "",
            optionsText: "",
            custom: true
          }
        ]
      };
    });
  };

  const addOrigin = () => {
    const v = originInput.trim();
    if (!v) return;
    if (!state.allowedOrigins.includes(v))
      set({ allowedOrigins: [...state.allowedOrigins, v] });
    setOriginInput("");
  };

  const flow = flows.find(f => f.id === Number(state.flowId));

  const createFlow = async () => {
    try {
      const { data } = await api.post("/lead-forms/flow", {
        formName: state.name || t("untitled"),
        eventKey: state.eventKey || undefined
      });
      setFlows(list => [...list, data]);
      set({ flowId: data.id, eventKey: data.eventKey });
      toast.success(t("flowCreated"));
    } catch (err) {
      toastError(err);
    }
  };

  const save = async () => {
    if (!state.name.trim()) {
      setTab("dest");
      toast.error(t("nameRequired"));
      return;
    }
    setSaving(true);
    const body = {
      name: state.name,
      isActive: state.isActive,
      allowedOrigins: state.allowedOrigins,
      redirectUrl: state.afterSubmit === "redirect" ? state.redirectUrl : "",
      fieldMap: state.fieldMap,
      config: {
        flowId: state.flowId || null,
        appearance: state.appearance,
        fields: previewCfg.fields
      }
    };
    if (!state.flowId) body.eventKey = state.eventKey;
    try {
      const { data } = state.id
        ? await api.put(`/lead-forms/${state.id}`, body)
        : await api.post("/lead-forms", body);
      toast.success(t("saved"));
      onSaved(data, !state.id);
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  const used = new Set(state.fields.map(f => f.name));

  const renderDest = () => (
    <>
      <TextField
        label={t("name")}
        value={state.name}
        onChange={e => set({ name: e.target.value })}
        helperText={t("nameHint")}
        fullWidth
        variant="outlined"
        margin="dense"
        autoFocus
        inputProps={{ maxLength: 80, "data-testid": "builder-name" }}
      />
      <div className={classes.section}>{t("destTitle")}</div>
      <div className={classes.hint}>{t("destHint")}</div>
      <FormControl variant="outlined" margin="dense" fullWidth>
        <InputLabel>{t("flow")}</InputLabel>
        <Select
          label={t("flow")}
          value={state.flowId || ""}
          onChange={e => {
            const f = flows.find(x => x.id === Number(e.target.value));
            set({
              flowId: e.target.value,
              eventKey: f?.eventKey || state.eventKey
            });
          }}
          inputProps={{ "data-testid": "builder-flow" }}
        >
          <MenuItem value="">
            <em>{t("noFlowChosen")}</em>
          </MenuItem>
          {flows.map(f => (
            <MenuItem
              key={f.id}
              value={f.id}
              data-testid={`builder-flow-${f.id}`}
            >
              {f.name}
              <Chip
                size="small"
                label={
                  f.isActive
                    ? t("flowActive")
                    : f.published
                      ? t("flowInactive")
                      : t("flowDraft")
                }
                style={{ marginLeft: 8, height: 20 }}
              />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={createFlow}
        data-testid="builder-create-flow"
      >
        {t("createFlow")}
      </Button>
      {flow ? (
        flow.isActive ? (
          <div
            className={`${classes.status} ${classes.okColor}`}
            data-testid="builder-flow-status"
          >
            <CheckCircleIcon /> {t("flowReady")}
          </div>
        ) : (
          <div
            className={`${classes.status} ${classes.warnColor}`}
            data-testid="builder-flow-status"
          >
            <WarningIcon /> {t("flowNotActive")}
          </div>
        )
      ) : (
        <div
          className={`${classes.status} ${classes.warnColor}`}
          data-testid="builder-flow-status"
        >
          <WarningIcon /> {t("flowMissing")}
        </div>
      )}

      <Accordion variant="outlined" style={{ marginTop: 16 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="body2" style={{ fontWeight: 600 }}>
            {t("advanced")}
          </Typography>
        </AccordionSummary>
        <AccordionDetails style={{ display: "block" }}>
          <TextField
            label={t("eventKey")}
            value={state.eventKey}
            onChange={e => set({ eventKey: e.target.value.trim() })}
            disabled={!!state.flowId}
            helperText={
              state.flowId ? t("eventKeyFromFlow") : t("eventKeyHint")
            }
            fullWidth
            variant="outlined"
            margin="dense"
          />
          <div className={classes.hint} style={{ marginTop: 8 }}>
            {t("serverNamesHint")}
          </div>
          {["telefone", "nome", "email"].map(k => (
            <TextField
              key={k}
              label={t(`serverNames.${k}`)}
              value={state.fieldMap[k]}
              onChange={e =>
                set({ fieldMap: { ...state.fieldMap, [k]: e.target.value } })
              }
              placeholder={t("default")}
              fullWidth
              variant="outlined"
              margin="dense"
              InputLabelProps={{ shrink: true }}
            />
          ))}
        </AccordionDetails>
      </Accordion>
    </>
  );

  const renderFields = () => (
    <>
      <div className={classes.hint} style={{ marginBottom: 8 }}>
        {t("fieldsHint")}
      </div>
      {state.fields.map((f, i) => {
        const fixed = FIXED.includes(f.name) && !f.custom;
        return (
          <Paper
            key={`${f.name}-${i}`}
            variant="outlined"
            className={`${classes.fieldRow} ${fixed ? classes.soft : ""}`}
            data-testid={`builder-field-${f.name}`}
          >
            <Chip
              size="small"
              label={typeLabel(f.type)}
              className={classes.typeChip}
            />
            <div className={classes.fieldMain}>
              <TextField
                label={t("label")}
                value={f.label}
                onChange={e => setField(i, { label: e.target.value })}
                fullWidth
                variant="outlined"
                margin="dense"
                inputProps={{
                  maxLength: 80,
                  "data-testid": `builder-label-${i}`
                }}
              />
              {f.type === "select" && (
                <TextField
                  label={t("options")}
                  value={f.optionsText}
                  onChange={e => setField(i, { optionsText: e.target.value })}
                  helperText={t("optionsHint")}
                  fullWidth
                  multiline
                  minRows={3}
                  variant="outlined"
                  margin="dense"
                  inputProps={{ "data-testid": `builder-options-${i}` }}
                />
              )}
              {["text", "textarea", "email", "tel"].includes(f.type) && (
                <TextField
                  label={t("placeholder")}
                  value={f.placeholder || ""}
                  onChange={e => setField(i, { placeholder: e.target.value })}
                  fullWidth
                  variant="outlined"
                  margin="dense"
                />
              )}
              <div className={classes.varHint}>
                {t("inFlow")} {`{evento.${f.name}}`}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center"
              }}
            >
              <Tooltip
                title={f.name === "telefone" ? t("phoneAlwaysRequired") : ""}
              >
                <span>
                  <FormControlLabel
                    labelPlacement="top"
                    label={
                      <span style={{ fontSize: 11 }}>{t("required")}</span>
                    }
                    control={
                      <Switch
                        size="small"
                        color="primary"
                        checked={!!f.required}
                        disabled={f.name === "telefone"}
                        onChange={e =>
                          setField(i, { required: e.target.checked })
                        }
                        data-testid={`builder-required-${i}`}
                      />
                    }
                    style={{ margin: 0 }}
                  />
                </span>
              </Tooltip>
              <div>
                <IconButton
                  size="small"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                >
                  <ArrowUpwardIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => move(i, 1)}
                  disabled={i === state.fields.length - 1}
                  data-testid={`builder-down-${i}`}
                >
                  <ArrowDownwardIcon fontSize="small" />
                </IconButton>
              </div>
              {fixed ? (
                <Tooltip title={t("fixedField")}>
                  <LockIcon
                    fontSize="small"
                    color="disabled"
                    style={{ marginTop: 4 }}
                  />
                </Tooltip>
              ) : (
                <IconButton
                  size="small"
                  onClick={() => removeField(i)}
                  data-testid={`builder-remove-${i}`}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              )}
            </div>
          </Paper>
        );
      })}
      <div className={classes.addBar}>
        <Typography variant="body2" style={{ fontWeight: 600, marginRight: 4 }}>
          {t("add")}
        </Typography>
        {Object.keys(PRESETS)
          .filter(k => !used.has(k))
          .map(k => (
            <Chip
              key={k}
              size="small"
              icon={<AddIcon />}
              label={t(`preset.${k}`)}
              clickable
              color="primary"
              variant="outlined"
              onClick={() => addPreset(k)}
              data-testid={`builder-add-${k}`}
            />
          ))}
        <Chip
          size="small"
          icon={<AddIcon />}
          label={t("customField")}
          clickable
          variant="outlined"
          onClick={e => setCustomAnchor(e.currentTarget)}
          data-testid="builder-add-custom"
        />
        <Menu
          anchorEl={customAnchor}
          open={!!customAnchor}
          onClose={() => setCustomAnchor(null)}
        >
          {CUSTOM_TYPES.map(type => (
            <MenuItem
              key={type}
              onClick={() => addCustom(type)}
              data-testid={`builder-custom-${type}`}
            >
              {typeLabel(type)}
            </MenuItem>
          ))}
        </Menu>
      </div>
    </>
  );

  const a = state.appearance;
  const renderLook = () => (
    <>
      <TextField
        label={t("look.title")}
        value={a.title}
        onChange={e => setAppearance({ title: e.target.value })}
        fullWidth
        variant="outlined"
        margin="dense"
        inputProps={{ maxLength: 80, "data-testid": "builder-title" }}
      />
      <TextField
        label={t("look.subtitle")}
        value={a.subtitle}
        onChange={e => setAppearance({ subtitle: e.target.value })}
        fullWidth
        multiline
        variant="outlined"
        margin="dense"
        inputProps={{ maxLength: 200 }}
      />
      <TextField
        label={t("look.button")}
        value={a.buttonText}
        onChange={e => setAppearance({ buttonText: e.target.value })}
        fullWidth
        variant="outlined"
        margin="dense"
        inputProps={{ maxLength: 40, "data-testid": "builder-button" }}
      />
      <div className={classes.section}>{t("look.color")}</div>
      <div className={classes.colorRow}>
        <input
          type="color"
          value={a.color}
          onChange={e => setAppearance({ color: e.target.value })}
          className={classes.colorInput}
          data-testid="builder-color"
        />
        <TextField
          value={a.color}
          onChange={e => {
            const v = e.target.value.trim();
            if (/^#[0-9a-fA-F]{0,6}$/.test(v)) setAppearance({ color: v });
          }}
          variant="outlined"
          size="small"
          style={{ width: 120 }}
        />
      </div>
      <div className={classes.section}>{t("look.radius")}</div>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={a.radius}
        onChange={(e, v) => v !== null && setAppearance({ radius: v })}
        className={classes.toggle}
      >
        {RADII.map(r => (
          <ToggleButton key={r} value={r} data-testid={`builder-radius-${r}`}>
            {t(`look.radius${r}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <div className={classes.section}>{t("look.theme")}</div>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={a.theme}
        onChange={(e, v) => v && setAppearance({ theme: v })}
        className={classes.toggle}
      >
        <ToggleButton value="light">{t("look.light")}</ToggleButton>
        <ToggleButton value="dark" data-testid="builder-theme-dark">
          {t("look.dark")}
        </ToggleButton>
      </ToggleButtonGroup>
    </>
  );

  const renderPublish = () => (
    <>
      <FormControlLabel
        control={
          <Switch
            color="primary"
            checked={state.isActive}
            onChange={e => set({ isActive: e.target.checked })}
          />
        }
        label={t("pub.active")}
      />
      <div className={classes.section}>{t("pub.after")}</div>
      <RadioGroup
        value={state.afterSubmit}
        onChange={e => set({ afterSubmit: e.target.value })}
      >
        <FormControlLabel
          value="message"
          control={<Radio color="primary" />}
          label={t("pub.showMessage")}
        />
        <FormControlLabel
          value="redirect"
          control={<Radio color="primary" />}
          label={t("pub.redirect")}
          data-testid="builder-after-redirect"
        />
      </RadioGroup>
      {state.afterSubmit === "message" ? (
        <TextField
          label={t("pub.message")}
          value={a.successMessage}
          onChange={e => setAppearance({ successMessage: e.target.value })}
          fullWidth
          multiline
          variant="outlined"
          margin="dense"
          inputProps={{ maxLength: 300 }}
        />
      ) : (
        <TextField
          label={t("pub.redirectUrl")}
          placeholder="https://www.seusite.com.br/obrigado"
          value={state.redirectUrl}
          onChange={e => set({ redirectUrl: e.target.value })}
          fullWidth
          variant="outlined"
          margin="dense"
          inputProps={{ "data-testid": "builder-redirect" }}
        />
      )}
      <div className={classes.section}>{t("pub.sites")}</div>
      <div className={classes.hint}>{t("pub.sitesHint")}</div>
      <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
        <TextField
          placeholder="www.seusite.com.br"
          value={originInput}
          onChange={e => setOriginInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter") {
              e.preventDefault();
              addOrigin();
            }
          }}
          variant="outlined"
          size="small"
          fullWidth
          inputProps={{ "data-testid": "builder-origin" }}
        />
        <Button
          variant="outlined"
          onClick={addOrigin}
          data-testid="builder-origin-add"
        >
          {t("pub.addSite")}
        </Button>
      </div>
      <div style={{ marginTop: 8 }}>
        {state.allowedOrigins.length === 0 ? (
          <span className={classes.hint}>{t("pub.anySite")}</span>
        ) : (
          state.allowedOrigins.map(o => (
            <Chip
              key={o}
              label={o}
              size="small"
              onDelete={() =>
                set({
                  allowedOrigins: state.allowedOrigins.filter(x => x !== o)
                })
              }
              style={{ margin: 2 }}
            />
          ))
        )}
      </div>
    </>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>{state.id ? t("editTitle") : t("newTitle")}</DialogTitle>
      <DialogContent>
        <div className={classes.body}>
          <div className={classes.left}>
            <Tabs
              value={tab}
              onChange={(e, v) => setTab(v)}
              indicatorColor="primary"
              textColor="primary"
              variant="scrollable"
              className={classes.tabs}
            >
              <Tab
                value="dest"
                label={t("tabs.dest")}
                data-testid="builder-tab-dest"
              />
              <Tab
                value="fields"
                label={t("tabs.fields")}
                data-testid="builder-tab-fields"
              />
              <Tab
                value="look"
                label={t("tabs.look")}
                data-testid="builder-tab-look"
              />
              <Tab
                value="publish"
                label={t("tabs.publish")}
                data-testid="builder-tab-publish"
              />
            </Tabs>
            {tab === "dest" && renderDest()}
            {tab === "fields" && renderFields()}
            {tab === "look" && renderLook()}
            {tab === "publish" && renderPublish()}
          </div>
          <div className={classes.previewBox}>
            <div className={classes.previewHead}>{t("preview")}</div>
            <iframe
              ref={iframeRef}
              title="preview"
              className={classes.iframe}
              sandbox="allow-scripts"
              srcDoc={previewDoc(base)}
              data-testid="builder-preview"
            />
          </div>
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{i18n.t("integrationsHub.cancel")}</Button>
        <Button
          color="primary"
          variant="contained"
          onClick={save}
          disabled={saving}
          data-testid="builder-save"
        >
          {i18n.t("integrationsHub.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LeadFormEditor;
