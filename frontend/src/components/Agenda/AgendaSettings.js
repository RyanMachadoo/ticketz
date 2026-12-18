import React, { useEffect, useMemo, useState } from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Box,
  Button,
  Chip,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@material-ui/core";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import SendWindowEditor from "../FollowUp/SendWindowEditor";

const t = (k, o) =>
  i18n.t(`agenda.settings.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

const VARS = [
  "{primeiro_nome}",
  "{tipo}",
  "{dia_semana}",
  "{data}",
  "{hora}",
  "{carro}",
  "{local}",
  "{consultor}"
];

const useStyles = makeStyles(theme => ({
  card: { padding: theme.spacing(2), marginBottom: theme.spacing(2) },
  head: { display: "flex", alignItems: "center", gap: theme.spacing(1) },
  title: { fontWeight: 700, fontSize: 15, flex: 1 },
  section: { fontWeight: 700, fontSize: 13, marginTop: theme.spacing(1.5) },
  hint: { fontSize: 12.5, color: theme.palette.text.secondary },
  code: {
    fontFamily: "monospace",
    fontSize: 12,
    whiteSpace: "pre-wrap",
    background: theme.palette.type === "dark" ? "#1e1e1e" : "#f4f5f7",
    padding: theme.spacing(1),
    borderRadius: 6,
    marginTop: theme.spacing(1)
  },
  varChip: { marginRight: 4, marginTop: 4, cursor: "pointer" }
}));

const TypeCard = ({ type, templates, onSaved }) => {
  const classes = useStyles();
  const [f, setF] = useState(null);
  const [saving, setSaving] = useState(false);
  const [test, setTest] = useState(null);
  useEffect(() => {
    setF({
      ...type,
      minNoticeHours: Math.round((type.minNoticeMinutes / 60) * 10) / 10,
      apiToken: ""
    });
  }, [type]);
  if (!f) return null;
  const set = p => setF(x => ({ ...x, ...p }));
  const tpl = (templates || []).find(x => x.name === f.reminderTemplateName);
  const nVars = tpl
    ? Number(tpl.variablesCount) || 0
    : (f.reminderTemplateParams || []).length;
  const params = Array.from(
    { length: nVars },
    (_, i) => (f.reminderTemplateParams || [])[i] || ""
  );
  const save = async () => {
    setSaving(true);
    try {
      const body = {
        name: f.name,
        isActive: f.isActive,
        durationMinutes: Number(f.durationMinutes),
        minNoticeMinutes: Math.round(Number(f.minNoticeHours) * 60),
        maxDaysAhead: Number(f.maxDaysAhead),
        location: f.location,
        instructions: f.instructions,
        hours: f.hours,
        reminderTemplateName: f.reminderTemplateName || null,
        reminderTemplateLanguage:
          tpl?.language || f.reminderTemplateLanguage || "pt_BR",
        reminderTemplateParams: f.reminderTemplateName ? params : []
      };
      if (f.key === "service") {
        body.apiUrl = f.apiUrl;
        body.notifyNumber = f.notifyNumber;
        if (f.apiToken) body.apiToken = f.apiToken;
      }
      await api.put(`/appointments/types/${f.id}`, body);
      toast.success(t("saved"));
      onSaved();
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };
  const runTest = async () => {
    setTest(null);
    try {
      const { data } = await api.post("/appointments/types/service/test");
      setTest({ ok: true, ...data });
    } catch (err) {
      setTest({ ok: false, error: err?.response?.data?.error || "erro" });
    }
  };
  return (
    <Paper
      variant="outlined"
      className={classes.card}
      data-testid={`agenda-type-${f.key}`}
    >
      <div className={classes.head}>
        <span className={classes.title}>{type.name}</span>
        <FormControlLabel
          control={
            <Switch
              color="primary"
              checked={!!f.isActive}
              onChange={e => set({ isActive: e.target.checked })}
              inputProps={{ "data-testid": `agenda-type-active-${f.key}` }}
            />
          }
          label={f.isActive ? t("active") : t("inactive")}
        />
      </div>
      <Typography className={classes.hint}>{t(`typeHint.${f.key}`)}</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            label={t("f.name")}
            value={f.name}
            onChange={e => set({ name: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
          />
        </Grid>
        <Grid item xs={4} sm={2}>
          <TextField
            type="number"
            label={t("f.duration")}
            value={f.durationMinutes}
            onChange={e => set({ durationMinutes: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            inputProps={{ min: 15, step: 15 }}
          />
        </Grid>
        <Grid item xs={4} sm={3}>
          <TextField
            type="number"
            label={t("f.minNotice")}
            value={f.minNoticeHours}
            onChange={e => set({ minNoticeHours: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            inputProps={{ min: 0, step: 0.5 }}
          />
        </Grid>
        <Grid item xs={4} sm={3}>
          <TextField
            type="number"
            label={t("f.maxDays")}
            value={f.maxDaysAhead}
            onChange={e => set({ maxDaysAhead: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            inputProps={{ min: 1 }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label={t("f.location")}
            value={f.location}
            onChange={e => set({ location: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            placeholder={t("f.locationPh")}
          />
        </Grid>
      </Grid>

      {f.key !== "service" ? (
        <>
          <Typography className={classes.section}>{t("hours")}</Typography>
          <SendWindowEditor
            value={f.hours}
            onChange={h => set({ hours: h })}
            hideEnabled
          />
        </>
      ) : (
        <>
          <Typography className={classes.section}>{t("api.title")}</Typography>
          <Typography className={classes.hint}>{t("api.hint")}</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label={t("api.url")}
                value={f.apiUrl}
                onChange={e => set({ apiUrl: e.target.value })}
                variant="outlined"
                margin="dense"
                fullWidth
                placeholder="https://api.interna.francauto/oficina"
                inputProps={{ "data-testid": "agenda-api-url" }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                type="password"
                label={t("api.token")}
                value={f.apiToken}
                onChange={e => set({ apiToken: e.target.value })}
                variant="outlined"
                margin="dense"
                fullWidth
                placeholder={f.apiTokenSet ? f.apiTokenHint : ""}
                autoComplete="new-password"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label={t("api.notify")}
                value={f.notifyNumber}
                onChange={e => set({ notifyNumber: e.target.value })}
                variant="outlined"
                margin="dense"
                fullWidth
              />
            </Grid>
          </Grid>
          <Box display="flex" alignItems="center" style={{ gap: 8 }}>
            <Button
              size="small"
              variant="outlined"
              onClick={runTest}
              disabled={!type.apiUrl}
              data-testid="agenda-api-test"
            >
              {t("api.test")}
            </Button>
            {test && (
              <Typography
                variant="body2"
                style={{ color: test.ok ? "#2E7D32" : "#C62828" }}
                data-testid="agenda-api-result"
              >
                {test.ok
                  ? t("api.testOk", {
                      n: test.count,
                      date: test.date.split("-").reverse().join("/")
                    })
                  : test.error}
              </Typography>
            )}
          </Box>
          <div className={classes.code}>{t("api.contract")}</div>
        </>
      )}

      <Typography className={classes.section}>{t("reminder.title")}</Typography>
      <Typography className={classes.hint}>{t("reminder.hint")}</Typography>
      <FormControl variant="outlined" margin="dense" fullWidth>
        <InputLabel shrink>{t("reminder.template")}</InputLabel>
        <Select
          value={f.reminderTemplateName || ""}
          label={t("reminder.template")}
          notched
          displayEmpty
          renderValue={v => v || t("reminder.none")}
          onChange={e => set({ reminderTemplateName: e.target.value })}
        >
          <MenuItem value="">
            <em>{t("reminder.none")}</em>
          </MenuItem>
          {f.reminderTemplateName && !tpl && (
            <MenuItem value={f.reminderTemplateName}>
              {f.reminderTemplateName}
            </MenuItem>
          )}
          {(templates || []).map(x => (
            <MenuItem key={`${x.name}|${x.language}`} value={x.name}>
              {x.name} ({x.language})
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {f.reminderTemplateName &&
        params.map((p, i) => (
          <Box key={i}>
            <TextField
              label={t("reminder.param", { n: i + 1 })}
              value={p}
              onChange={e => {
                const next = params.slice();
                next[i] = e.target.value;
                set({ reminderTemplateParams: next });
              }}
              variant="outlined"
              margin="dense"
              fullWidth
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
                  set({ reminderTemplateParams: next });
                }}
              />
            ))}
          </Box>
        ))}
      <Box textAlign="right" mt={1}>
        <Button
          color="primary"
          variant="contained"
          onClick={save}
          disabled={saving}
          data-testid={`agenda-type-save-${f.key}`}
        >
          {t("save")}
        </Button>
      </Box>
    </Paper>
  );
};

const AgendaSettings = ({ settings, onChanged, connections }) => {
  const classes = useStyles();
  const history = useHistory();
  const [templates, setTemplates] = useState([]);
  const [car, setCar] = useState({ name: "", plate: "" });

  const officialId = useMemo(() => {
    const o = (connections || []).find(c => c.channel === "whatsapp_oficial");
    return o?.id || null;
  }, [connections]);

  useEffect(() => {
    if (!officialId) return;
    api
      .get(`/wa-api/${officialId}/templates`, { params: { onlyApproved: 1 } })
      .then(({ data }) => setTemplates(Array.isArray(data) ? data : []))
      .catch(() => setTemplates([]));
  }, [officialId]);

  const addCar = async () => {
    try {
      await api.post("/appointments/resources", car);
      setCar({ name: "", plate: "" });
      onChanged();
    } catch (err) {
      toastError(err);
    }
  };
  const toggleCar = async (c, isActive) => {
    try {
      await api.put(`/appointments/resources/${c.id}`, { ...c, isActive });
      onChanged();
    } catch (err) {
      toastError(err);
    }
  };
  const removeCar = async c => {
    try {
      await api.delete(`/appointments/resources/${c.id}`);
      onChanged();
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <div>
      <Paper
        variant="outlined"
        className={classes.card}
        data-testid="agenda-support"
      >
        <div className={classes.head}>
          <span className={classes.title}>{t("support.title")}</span>
          <Button size="small" onClick={() => history.push("/users")}>
            {t("support.manage")}
          </Button>
        </div>
        <Typography className={classes.hint}>{t("support.hint")}</Typography>
        <Box mt={1}>
          {!settings.support.length && (
            <Typography variant="body2" style={{ color: "#B26A00" }}>
              {t("support.none")}
            </Typography>
          )}
          {settings.support.map(u => (
            <Chip
              key={u.id}
              label={`${u.name}${u.hasWhatsapp ? "" : ` · ${t("support.noWhatsapp")}`}`}
              style={{ margin: 3 }}
            />
          ))}
        </Box>
      </Paper>

      <Paper
        variant="outlined"
        className={classes.card}
        data-testid="agenda-cars"
      >
        <div className={classes.head}>
          <span className={classes.title}>{t("cars.title")}</span>
        </div>
        <Typography className={classes.hint}>{t("cars.hint")}</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("cars.name")}</TableCell>
              <TableCell>{t("cars.plate")}</TableCell>
              <TableCell>{t("cars.active")}</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {settings.cars.map(c => (
              <TableRow key={c.id}>
                <TableCell>{c.name}</TableCell>
                <TableCell>{c.plate || "—"}</TableCell>
                <TableCell>
                  <Switch
                    size="small"
                    color="primary"
                    checked={c.isActive}
                    onChange={e => toggleCar(c, e.target.checked)}
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => removeCar(c)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Box display="flex" style={{ gap: 8 }} mt={1}>
          <TextField
            label={t("cars.name")}
            value={car.name}
            onChange={e => setCar({ ...car, name: e.target.value })}
            variant="outlined"
            margin="dense"
            placeholder="Polo Highline"
            inputProps={{ "data-testid": "agenda-car-name" }}
          />
          <TextField
            label={t("cars.plate")}
            value={car.plate}
            onChange={e => setCar({ ...car, plate: e.target.value })}
            variant="outlined"
            margin="dense"
          />
          <Button
            color="primary"
            onClick={addCar}
            disabled={!car.name.trim()}
            data-testid="agenda-car-add"
          >
            {t("cars.add")}
          </Button>
        </Box>
      </Paper>

      {settings.types.map(type => (
        <TypeCard
          key={`${type.id}-${type.isActive}-${type.name}`}
          type={type}
          templates={templates}
          onSaved={onChanged}
        />
      ))}
    </div>
  );
};

export default AgendaSettings;
