import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import { Button, Paper, TextField, Typography } from "@material-ui/core";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AreaPicker, KeyPicker } from "./RoleStep";
import { t } from "./shared";

const useStyles = makeStyles(theme => ({
  paper: {
    flex: 1,
    overflowY: "auto",
    padding: theme.spacing(3),
    [theme.breakpoints.down("xs")]: { padding: theme.spacing(2) },
    ...theme.scrollbarStyles
  },
  inner: { maxWidth: 820 },
  buttons: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1),
    marginTop: theme.spacing(3)
  }
}));

/** Primeiro passo de um agente novo: a área, o nome e o que ele faz. */
const NewAgent = () => {
  const classes = useStyles();
  const history = useHistory();
  const [form, setForm] = useState({
    area: "",
    name: "",
    about: "",
    company: ""
  });
  const [key, setKey] = useState({ from: "", apiKey: "" });
  const [agents, setAgents] = useState([]);
  const [saving, setSaving] = useState(false);
  const set = data => setForm(f => ({ ...f, ...data }));

  useEffect(() => {
    api
      .get("/ai-agents")
      .then(({ data }) => {
        const withKey = data.filter(a => a.hasApiKey);
        setAgents(withKey);
        if (withKey.length) setKey({ from: withKey[0].id, apiKey: "" });
      })
      .catch(toastError);
  }, []);

  const hasKey = !!key.from || key.apiKey.trim().length > 10;
  const ready = form.area && form.name.trim().length >= 2;

  const create = async withAi => {
    setSaving(true);
    try {
      const { data } = await api.post("/ai-agents", {
        name: form.name,
        area: form.area,
        about: form.about,
        ...(form.company.trim() ? { company: form.company.trim() } : {}),
        ...(key.from
          ? { apiKeyFromAgentId: key.from }
          : { apiKey: key.apiKey.trim() }),
        // padrões de quem está começando
        inactivityTimeoutMinutes: 30,
        repeatTransferThreshold: 3
      });
      if (withAi)
        await api.post(`/ai-agents/${data.id}/builder/jobs`, {
          kind: "generate"
        });
      history.replace(
        `/ai-agents/${data.id}?step=${withAi ? "script" : "role"}`
      );
    } catch (err) {
      toastError(err);
      setSaving(false);
    }
  };

  return (
    <MainContainer>
      <MainHeader>
        <Title>{t("new.title")}</Title>
      </MainHeader>
      <Paper variant="outlined" className={classes.paper}>
        <div className={classes.inner}>
          <Typography style={{ fontWeight: 600 }}>{t("role.area")}</Typography>
          <AreaPicker value={form.area} onChange={area => set({ area })} />
          <TextField
            label={t("new.name")}
            helperText={t("new.nameHint")}
            value={form.name}
            onChange={e => set({ name: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            inputProps={{ maxLength: 40, "data-testid": "new-name" }}
          />
          <TextField
            label={t("role.about")}
            placeholder={t("new.aboutExample")}
            helperText={t("role.aboutHint")}
            value={form.about}
            onChange={e => set({ about: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            multiline
            minRows={5}
            InputLabelProps={{ shrink: true }}
            inputProps={{ maxLength: 3000, "data-testid": "new-about" }}
          />
          <TextField
            label={t("new.company")}
            helperText={t("new.companyHint")}
            value={form.company}
            onChange={e => set({ company: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
          />
          <KeyPicker agents={agents} value={key} onChange={setKey} />
          <div className={classes.buttons}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => create(true)}
              disabled={!ready || !hasKey || saving}
              data-testid="create-ai"
            >
              {t("new.withAi")}
            </Button>
            <Button
              onClick={() => create(false)}
              disabled={!ready || saving}
              data-testid="create-preset"
            >
              {t("new.withPreset")}
            </Button>
          </div>
          <Typography
            variant="body2"
            color="textSecondary"
            style={{ marginTop: 12 }}
          >
            {t("new.after")}
          </Typography>
        </div>
      </Paper>
    </MainContainer>
  );
};

export default NewAgent;
