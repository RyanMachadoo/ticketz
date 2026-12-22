import React, { useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import {
  Button,
  Collapse,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import {
  CLAUDE_MODELS,
  isRetiredModel,
  usesTemperature
} from "../../helpers/claudeModels";
import ListField from "./ListField";
import { m, t } from "./shared";

const useStyles = makeStyles(theme => ({
  title: { fontWeight: 600 },
  section: { marginBottom: theme.spacing(3.5) },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: theme.spacing(0, 2),
    [theme.breakpoints.down("xs")]: { gridTemplateColumns: "1fr" }
  },
  seller: {
    display: "grid",
    gridTemplateColumns: "auto 1.2fr 1fr 1fr auto",
    gap: theme.spacing(1),
    alignItems: "center",
    padding: theme.spacing(1, 1.5),
    marginTop: theme.spacing(1),
    [theme.breakpoints.down("xs")]: { gridTemplateColumns: "1fr auto" }
  }
}));

const LimitsStep = ({ bp, setBp, cfg, setCfg, queues, connections }) => {
  const classes = useStyles();
  const [advanced, setAdvanced] = useState(isRetiredModel(cfg.model));
  const text = (key, label, hint, extra = {}) => (
    <TextField
      label={m(label)}
      helperText={hint ? m(hint) : ""}
      value={cfg[key]}
      onChange={e => setCfg({ [key]: e.target.value })}
      variant="outlined"
      margin="dense"
      fullWidth
      {...extra}
    />
  );
  const number = (key, label, hint) =>
    text(key, label, hint, { type: "number", inputProps: { min: 0 } });
  const setGuard = data =>
    setCfg({ guardrails: { ...cfg.guardrails, ...data } });
  const setSeller = (i, data) =>
    setCfg({
      sellers: cfg.sellers.map((s, k) => (k === i ? { ...s, ...data } : s))
    });

  return (
    <>
      {bp && (
        <>
          <ListField
            title={t("limits.handoff")}
            hint={t("limits.handoffHint")}
            items={bp.handoff}
            onChange={handoff => setBp({ handoff })}
            placeholder={t("limits.handoffExample")}
            testid="handoff"
          />
          <ListField
            title={t("limits.never")}
            items={bp.never}
            onChange={never => setBp({ never })}
            placeholder={t("limits.neverExample")}
            testid="never"
          />
          <ListField
            title={t("limits.outOfScope")}
            hint={t("limits.outOfScopeHint")}
            items={bp.outOfScope}
            onChange={outOfScope => setBp({ outOfScope })}
            placeholder={t("limits.outOfScopeExample")}
            testid="out-of-scope"
          />
        </>
      )}

      <div className={classes.section}>
        <Typography className={classes.title}>
          {t("limits.whoTakes")}
        </Typography>
        <TextField
          select
          label={m("transferQueue")}
          helperText={m("transferQueueHint")}
          value={cfg.transferQueueId}
          onChange={e => setCfg({ transferQueueId: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          SelectProps={{ displayEmpty: true }}
          InputLabelProps={{ shrink: true }}
        >
          <MenuItem value="">{m("transferQueueDefault")}</MenuItem>
          {queues.map(q => (
            <MenuItem key={q.id} value={q.id}>
              {q.name}
            </MenuItem>
          ))}
        </TextField>
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ marginTop: 12 }}
        >
          {m("sellersHint")}
        </Typography>
        {cfg.sellers.map((s, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <Paper key={i} variant="outlined" className={classes.seller}>
            <Switch
              color="primary"
              checked={s.ativo !== false}
              onChange={e => setSeller(i, { ativo: e.target.checked })}
              inputProps={{ "aria-label": m("sellerActive") }}
            />
            {[
              ["nome", "sellerName"],
              ["numero", "sellerNumber"],
              ["aliases", "sellerAliases"]
            ].map(([k, label]) => (
              <TextField
                key={k}
                label={m(label)}
                value={s[k] || ""}
                onChange={e => setSeller(i, { [k]: e.target.value })}
                margin="dense"
              />
            ))}
            <IconButton
              size="small"
              onClick={() =>
                setCfg({ sellers: cfg.sellers.filter((_, k) => k !== i) })
              }
              aria-label={t("remove")}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Paper>
        ))}
        <Button
          size="small"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() =>
            setCfg({
              sellers: [
                ...cfg.sellers,
                { nome: "", numero: "", aliases: "", ativo: true }
              ]
            })
          }
          style={{ marginTop: 8 }}
        >
          {m("addSeller")}
        </Button>
        {cfg.sellers.length > 0 && (
          <>
            <TextField
              select
              label={m("sellerNotifyConnection")}
              helperText={m("sellerNotifyConnectionHint")}
              value={cfg.sellerNotifyWhatsappId}
              onChange={e => setCfg({ sellerNotifyWhatsappId: e.target.value })}
              variant="outlined"
              margin="dense"
              fullWidth
              SelectProps={{ displayEmpty: true }}
              InputLabelProps={{ shrink: true }}
            >
              <MenuItem value="">{m("sellerNotifyConnectionDefault")}</MenuItem>
              {connections.map(c => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
            {text(
              "sellerTemplateName",
              "sellerTemplateName",
              "sellerTemplateNameHint"
            )}
            {text("sellerTemplateLang", "sellerTemplateLang")}
          </>
        )}
      </div>

      <div className={classes.section}>
        <Typography className={classes.title}>
          {t("limits.automatic")}
        </Typography>
        <div className={classes.grid}>
          {number(
            "inactivityTimeoutMinutes",
            "inactivityTimeout",
            "inactivityTimeoutHint"
          )}
          {number(
            "repeatTransferThreshold",
            "repeatTransfer",
            "repeatTransferHint"
          )}
          {number(
            "conversationResetDays",
            "conversationResetDays",
            "conversationResetDaysHint"
          )}
        </div>
      </div>

      <Button
        onClick={() => setAdvanced(v => !v)}
        endIcon={
          <ExpandMoreIcon
            style={{ transform: advanced ? "rotate(180deg)" : "none" }}
          />
        }
        aria-expanded={advanced}
        data-testid="limits-advanced"
      >
        {t("limits.advanced")}
      </Button>
      <Collapse in={advanced} unmountOnExit>
        <TextField
          select
          label={m("model")}
          helperText={
            isRetiredModel(cfg.model) ? m("modelRetired") : m("modelHint")
          }
          error={isRetiredModel(cfg.model)}
          value={cfg.model}
          onChange={e => setCfg({ model: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          data-testid="agent-model"
        >
          {CLAUDE_MODELS.map(x => (
            <MenuItem key={x.id} value={x.id}>
              {x.name} · {m(`models.${x.hint}`)}
            </MenuItem>
          ))}
          {/* modelo atual fora da lista (versão anterior) */}
          {cfg.model && !CLAUDE_MODELS.some(x => x.id === cfg.model) && (
            <MenuItem value={cfg.model}>{cfg.model}</MenuItem>
          )}
        </TextField>
        <div className={classes.grid}>
          {number("maxTokens", "maxTokens")}
          {number("maxToolSteps", "maxToolSteps")}
          {text(
            "temperature",
            "temperature",
            usesTemperature(cfg.model) ? "" : "temperatureUnused",
            {
              type: "number",
              disabled: !usesTemperature(cfg.model),
              inputProps: { step: 0.1, min: 0, max: 1 }
            }
          )}
        </div>
        {text("anthropicWorkspaceId", "workspaceId", "workspaceIdHint")}
        <Typography className={classes.title} style={{ marginTop: 16 }}>
          {m("guardrailsTitle")}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {m("guardrailsHint")}
        </Typography>
        <FormControlLabel
          control={
            <Switch
              color="primary"
              checked={cfg.guardrails.maskPii}
              onChange={e => setGuard({ maskPii: e.target.checked })}
            />
          }
          label={m("maskPii")}
        />
        {[
          ["maxToolCallsPerTurn", "number"],
          ["allowedDomains"],
          ["blockedDomains"],
          ["blockedKeywords"]
        ].map(([k, type]) => (
          <TextField
            key={k}
            label={m(k)}
            helperText={m(`${k}Hint`)}
            type={type || "text"}
            value={cfg.guardrails[k]}
            onChange={e => setGuard({ [k]: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
          />
        ))}
      </Collapse>
    </>
  );
};

export default LimitsStep;
