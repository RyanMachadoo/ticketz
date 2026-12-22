import React from "react";
import clsx from "clsx";
import { makeStyles, alpha } from "@material-ui/core/styles";
import { ButtonBase, MenuItem, TextField, Typography } from "@material-ui/core";
import { AREAS, m, t } from "./shared";

const useStyles = makeStyles(theme => ({
  areas: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
    gap: theme.spacing(1),
    margin: theme.spacing(1, 0, 2.5),
    [theme.breakpoints.down("xs")]: { gridTemplateColumns: "1fr 1fr" }
  },
  area: {
    display: "block",
    textAlign: "left",
    padding: theme.spacing(1.25, 1.5),
    borderRadius: 10,
    border: `1px solid ${theme.palette.divider}`,
    "&:hover": { borderColor: theme.palette.primary.main },
    "&.Mui-focusVisible": {
      outline: `2px solid ${theme.palette.primary.main}`
    }
  },
  on: {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.07),
    boxShadow: `inset 0 0 0 1px ${theme.palette.primary.main}`
  },
  areaName: { fontWeight: 600, fontSize: 14 }
}));

/** Escolha da área em cartões. */
export const AreaPicker = ({ value, onChange }) => {
  const classes = useStyles();
  return (
    <div
      className={classes.areas}
      role="radiogroup"
      aria-label={t("role.area")}
    >
      {AREAS.map(a => (
        <ButtonBase
          key={a}
          role="radio"
          aria-checked={value === a}
          className={clsx(classes.area, value === a && classes.on)}
          onClick={() => onChange(a)}
          data-testid={`area-${a}`}
        >
          <Typography className={classes.areaName}>
            {t(`areas.${a}.name`)}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {t(`areas.${a}.hint`)}
          </Typography>
        </ButtonBase>
      ))}
    </div>
  );
};

/**
 * Chave da Anthropic: usa a de outro agente da empresa ou uma nova.
 * `value`: { from: id | "", apiKey }
 */
export const KeyPicker = ({ agents, value, onChange }) => (
  <>
    {agents.length > 0 && (
      <TextField
        select
        label={t("role.keyFrom")}
        value={value.from}
        onChange={e => onChange({ ...value, from: e.target.value })}
        variant="outlined"
        margin="dense"
        fullWidth
        SelectProps={{ displayEmpty: true }}
        InputLabelProps={{ shrink: true }}
        data-testid="key-from"
      >
        {agents.map(a => (
          <MenuItem key={a.id} value={a.id}>
            {t("role.keySame", { name: a.name })}
          </MenuItem>
        ))}
        <MenuItem value="">{t("role.keyNew")}</MenuItem>
      </TextField>
    )}
    {!value.from && (
      <TextField
        label={m("apiKey")}
        helperText={t("role.keyHint")}
        value={value.apiKey}
        onChange={e => onChange({ ...value, apiKey: e.target.value })}
        type="password"
        variant="outlined"
        margin="dense"
        fullWidth
        inputProps={{ autoComplete: "off", "data-testid": "api-key" }}
      />
    )}
  </>
);

const RoleStep = ({ cfg, setCfg, bp, setBp, hasApiKey }) => (
  <>
    <TextField
      label={t("role.internalName")}
      helperText={t("role.internalNameHint")}
      value={cfg.name}
      onChange={e => setCfg({ name: e.target.value })}
      variant="outlined"
      margin="dense"
      fullWidth
      inputProps={{ "data-testid": "agent-name" }}
    />
    {bp && (
      <>
        <TextField
          label={t("role.goal")}
          helperText={t("role.goalHint")}
          value={bp.goal}
          onChange={e => setBp({ goal: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          multiline
          minRows={2}
          inputProps={{ "data-testid": "agent-goal" }}
        />
        <TextField
          label={t("role.company")}
          value={bp.company}
          onChange={e => setBp({ company: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
        />
        <TextField
          label={t("role.about")}
          helperText={t("role.aboutHint")}
          value={bp.about}
          onChange={e => setBp({ about: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          multiline
          minRows={3}
          inputProps={{ "data-testid": "agent-about" }}
        />
      </>
    )}
    <TextField
      label={m("apiKey")}
      helperText={hasApiKey ? m("apiKeyKeep") : t("role.keyHint")}
      value={cfg.apiKey}
      onChange={e => setCfg({ apiKey: e.target.value })}
      type="password"
      placeholder={hasApiKey ? "••••••••" : ""}
      variant="outlined"
      margin="dense"
      fullWidth
      InputLabelProps={{ shrink: true }}
      inputProps={{ autoComplete: "off" }}
    />
  </>
);

export default RoleStep;
