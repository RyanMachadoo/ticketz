import React from "react";
import { makeStyles, alpha } from "@material-ui/core/styles";
import { MenuItem, TextField, Typography } from "@material-ui/core";
import ListField from "./ListField";
import { t } from "./shared";

const useStyles = makeStyles(theme => ({
  row: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: theme.spacing(0, 2),
    [theme.breakpoints.down("xs")]: { gridTemplateColumns: "1fr" }
  },
  bubble: {
    display: "inline-block",
    maxWidth: 420,
    margin: theme.spacing(1, 0, 3),
    padding: theme.spacing(1.25, 1.75),
    borderRadius: "14px 14px 14px 4px",
    backgroundColor: alpha(theme.palette.primary.main, 0.09),
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere"
  }
}));

const VoiceStep = ({ bp, setBp }) => {
  const classes = useStyles();
  const p = bp.persona;
  const set = data => setBp({ persona: { ...p, ...data } });
  const select = (key, options) => (
    <TextField
      select
      label={t(`voice.${key}`)}
      value={p[key]}
      onChange={e => set({ [key]: e.target.value })}
      variant="outlined"
      margin="dense"
      fullWidth
    >
      {options.map(o => (
        <MenuItem key={o} value={o}>
          {t(`voice.options.${o}`)}
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <>
      <TextField
        label={t("voice.name")}
        helperText={t("voice.nameHint")}
        value={p.name}
        onChange={e => set({ name: e.target.value })}
        variant="outlined"
        margin="dense"
        fullWidth
        inputProps={{ "data-testid": "voice-name" }}
      />
      <div className={classes.row}>
        {select("tone", ["friendly", "formal", "direct"])}
        {select("treatment", ["voce", "senhor"])}
        {select("emoji", ["never", "few", "free"])}
      </div>
      <TextField
        label={t("voice.greeting")}
        helperText={t("voice.greetingHint")}
        value={p.greeting}
        onChange={e => set({ greeting: e.target.value })}
        variant="outlined"
        margin="dense"
        fullWidth
        multiline
        minRows={2}
        inputProps={{ "data-testid": "voice-greeting" }}
      />
      {p.greeting && (
        <div>
          <Typography variant="caption" color="textSecondary" display="block">
            {t("voice.preview")}
          </Typography>
          <Typography className={classes.bubble}>{p.greeting}</Typography>
        </div>
      )}
      <ListField
        title={t("voice.phrases")}
        items={p.phrases}
        onChange={phrases => set({ phrases })}
        placeholder={t("voice.phrasesExample")}
        testid="voice-phrases"
      />
      <ListField
        title={t("voice.avoid")}
        items={p.avoid}
        onChange={avoid => set({ avoid })}
        placeholder={t("voice.avoidExample")}
        testid="voice-avoid"
      />
    </>
  );
};

export default VoiceStep;
