import React, { useState } from "react";
import { makeStyles, alpha } from "@material-ui/core/styles";
import { Button, TextField, Typography } from "@material-ui/core";
import ConfirmationModal from "../../components/ConfirmationModal";
import StageTimeline from "./StageTimeline";
import { t } from "./shared";

const useStyles = makeStyles(theme => ({
  box: {
    padding: theme.spacing(2),
    marginBottom: theme.spacing(2.5),
    borderRadius: 10,
    backgroundColor: alpha(theme.palette.primary.main, 0.07)
  },
  omissions: { margin: theme.spacing(1, 0, 0), paddingLeft: theme.spacing(2.5) }
}));

const ScriptStep = ({ build, bp, setBp, cfg, setCfg, hasApiKey, startJob }) => {
  const classes = useStyles();
  const [confirm, setConfirm] = useState(false);

  if (!bp) {
    // agente anterior à time-line: texto livre, até converter
    return (
      <>
        <div className={classes.box}>
          <Typography style={{ fontWeight: 600 }}>
            {t("convert.title")}
          </Typography>
          <Typography variant="body2" style={{ margin: "4px 0 12px" }}>
            {t("convert.hint")}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => startJob("convert")}
            disabled={!hasApiKey || !cfg.systemPrompt.trim()}
            data-testid="convert"
          >
            {t("convert.button")}
          </Button>
        </div>
        <TextField
          label={t("convert.current")}
          helperText={t("convert.currentHint")}
          value={cfg.systemPrompt}
          onChange={e => setCfg({ systemPrompt: e.target.value })}
          variant="outlined"
          fullWidth
          multiline
          minRows={8}
          inputProps={{ "data-testid": "legacy-prompt" }}
        />
      </>
    );
  }

  const converted = !build.published && build.convert?.status === "done";
  const omissions = build.convert?.result?.omissions || [];
  return (
    <>
      <ConfirmationModal
        title={t("script.confirmTitle")}
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => startJob("generate")}
      >
        {t("script.confirmText")}
      </ConfirmationModal>
      {converted ? (
        <div className={classes.box} data-testid="converted">
          <Typography style={{ fontWeight: 600 }}>
            {t("convert.done")}
          </Typography>
          <Typography variant="body2">{t("convert.doneHint")}</Typography>
          {omissions.length > 0 && (
            <>
              <Typography variant="body2" style={{ marginTop: 8 }}>
                {t("convert.omissions")}
              </Typography>
              <ul className={classes.omissions}>
                {omissions.map(o => (
                  <Typography key={o} component="li" variant="body2">
                    {o}
                  </Typography>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        <div className={classes.box}>
          <Typography variant="body2" style={{ marginBottom: 12 }}>
            {t("script.aiHint")}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => setConfirm(true)}
            disabled={!hasApiKey}
            data-testid="generate"
          >
            {t("script.ai")}
          </Button>
        </div>
      )}
      <StageTimeline
        stages={bp.stages}
        onChange={stages => setBp({ stages })}
      />
    </>
  );
};

export default ScriptStep;
