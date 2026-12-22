import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import AppointmentDialog from "../../components/Agenda/AppointmentDialog";
import AgendaSettings from "../../components/Agenda/AgendaSettings";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";
import { SocketContext } from "../../context/Socket/SocketContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * Agenda (18/12/2026): test-drive, visita, avaliação de usado e oficina.
 * Semana com os agendamentos; a IA e a equipe marcam nos horários livres.
 */

const t = (k, o) =>
  i18n.t(`agenda.${k}`, { ...o, interpolation: { escapeValue: false } });

const TYPE_COLOR = {
  test_drive: "#1565C0",
  visit: "#6A1B9A",
  trade_in: "#EF6C00",
  service: "#2E7D32"
};
const STATUS_COLOR = {
  scheduled: "#607D8B",
  confirmed: "#2E7D32",
  done: "#1565C0",
  no_show: "#C62828",
  canceled: "#9E9E9E"
};

const useStyles = makeStyles(theme => ({
  body: { flex: 1, overflowY: "auto", ...theme.scrollbarStyles },
  tabs: {
    marginBottom: theme.spacing(1),
    "& .MuiTab-root": { textTransform: "none", fontWeight: 600 }
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
    marginBottom: theme.spacing(1),
    flexWrap: "wrap"
  },
  week: {
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(140px, 1fr))",
    gap: theme.spacing(1),
    // Celular: um dia embaixo do outro.
    [theme.breakpoints.down("xs")]: { gridTemplateColumns: "1fr" }
  },
  day: {
    padding: theme.spacing(1),
    minHeight: 260,
    [theme.breakpoints.down("xs")]: { minHeight: 0 },
    background: theme.palette.background.paper
  },
  today: { outline: `2px solid ${theme.palette.primary.main}` },
  dayHead: {
    fontWeight: 700,
    fontSize: 13,
    marginBottom: theme.spacing(1),
    textTransform: "capitalize"
  },
  card: {
    padding: theme.spacing(0.75, 1),
    marginBottom: theme.spacing(0.75),
    borderLeft: "4px solid",
    cursor: "pointer",
    fontSize: 12.5,
    "&:hover": { boxShadow: theme.shadows[2] }
  },
  time: { fontWeight: 700 },
  muted: { color: theme.palette.text.secondary, fontSize: 12 }
}));

const pad = n => String(n).padStart(2, "0");
const localNow = () => new Date(Date.now() - 3 * 3600e3);
const dateStr = d => d.toISOString().slice(0, 10);
const mondayOf = ds => {
  const d = new Date(`${ds}T12:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7;
  return dateStr(new Date(d.getTime() - dow * 864e5));
};
const addDays = (ds, n) =>
  dateStr(new Date(Date.parse(`${ds}T12:00:00Z`) + n * 864e5));
const timeOf = iso => {
  const l = new Date(new Date(iso).getTime() - 3 * 3600e3);
  return `${pad(l.getUTCHours())}:${pad(l.getUTCMinutes())}`;
};
const dayOf = iso => dateStr(new Date(new Date(iso).getTime() - 3 * 3600e3));

const Agenda = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const isAdmin = can(user, "agenda.configure");
  const [tab, setTab] = useState("week");
  const [weekStart, setWeekStart] = useState(mondayOf(dateStr(localNow())));
  const [rows, setRows] = useState([]);
  const [settings, setSettings] = useState(null);
  const [connections, setConnections] = useState([]);
  const [showCanceled, setShowCanceled] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [menu, setMenu] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [reason, setReason] = useState("");
  const timer = useRef(null);

  const loadSettings = useCallback(async () => {
    try {
      const { data } = await api.get("/appointments/settings");
      setSettings(data);
    } catch (err) {
      toastError(err);
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/appointments", {
        params: { from: weekStart, to: addDays(weekStart, 6) }
      });
      setRows(data);
    } catch (err) {
      toastError(err);
    }
  }, [weekStart]);

  useEffect(() => {
    loadSettings();
    if (isAdmin)
      api
        .get("/whatsapp", { params: { session: 0 } })
        .then(({ data }) => setConnections(Array.isArray(data) ? data : []))
        .catch(() => null);
  }, [loadSettings, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = socketManager.GetSocket(user.companyId);
    const refresh = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(load, 500);
    };
    socket.on(`company-${user.companyId}-appointment`, refresh);
    return () => {
      clearTimeout(timer.current);
      socket.disconnect();
    };
  }, [socketManager, user.companyId, load]);

  const setStatus = async (a, status) => {
    setMenu(null);
    try {
      await api.post(`/appointments/${a.id}/status`, { status });
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const doCancel = async () => {
    try {
      await api.post(`/appointments/${cancelling.id}/cancel`, { reason });
      setCancelling(null);
      setReason("");
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const today = dateStr(localNow());
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const visible = rows.filter(r => showCanceled || r.status !== "canceled");
  const fmtDay = ds => {
    const d = new Date(`${ds}T12:00:00Z`);
    return `${t(`days.${d.getUTCDay()}`)} ${ds.slice(8, 10)}/${ds.slice(5, 7)}`;
  };
  const a = menu?.appointment;
  const active = a && ["scheduled", "confirmed"].includes(a.status);

  return (
    <MainContainer>
      <AppointmentDialog
        open={!!dialog}
        appointment={dialog?.appointment}
        settings={settings}
        onClose={() => setDialog(null)}
        onSaved={() => {
          setDialog(null);
          load();
        }}
      />
      <Dialog
        open={!!cancelling}
        onClose={() => setCancelling(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{t("cancelTitle")}</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {cancelling &&
              `${cancelling.type?.name} · ${cancelling.contact?.name}`}
          </Typography>
          <TextField
            label={t("cancelReason")}
            value={reason}
            onChange={e => setReason(e.target.value)}
            variant="outlined"
            margin="dense"
            fullWidth
            inputProps={{ "data-testid": "appt-cancel-reason" }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelling(null)}>{t("back")}</Button>
          <Button
            color="secondary"
            variant="contained"
            onClick={doCancel}
            data-testid="appt-cancel-confirm"
          >
            {t("cancelAction")}
          </Button>
        </DialogActions>
      </Dialog>
      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        {a?.ticketUuid && (
          <MenuItem onClick={() => history.push(`/tickets/${a.ticketUuid}`)}>
            {t("actions.openChat")}
          </MenuItem>
        )}
        {active && a.status !== "confirmed" && (
          <MenuItem
            onClick={() => setStatus(a, "confirmed")}
            data-testid="appt-act-confirm"
          >
            {t("actions.confirm")}
          </MenuItem>
        )}
        {active && (
          <MenuItem
            onClick={() => setStatus(a, "done")}
            data-testid="appt-act-done"
          >
            {t("actions.done")}
          </MenuItem>
        )}
        {active && (
          <MenuItem
            onClick={() => setStatus(a, "no_show")}
            data-testid="appt-act-noshow"
          >
            {t("actions.noShow")}
          </MenuItem>
        )}
        {active && (
          <MenuItem
            onClick={() => {
              setMenu(null);
              setDialog({ appointment: a });
            }}
            data-testid="appt-act-reschedule"
          >
            {t("actions.reschedule")}
          </MenuItem>
        )}
        {active && (
          <MenuItem
            onClick={() => {
              setMenu(null);
              setCancelling(a);
            }}
            data-testid="appt-act-cancel"
          >
            {t("actions.cancel")}
          </MenuItem>
        )}
      </Menu>
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setDialog({})}
            disabled={!settings}
            data-testid="agenda-new"
          >
            {t("new")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Tabs
        value={tab}
        onChange={(e, v) => setTab(v)}
        indicatorColor="primary"
        textColor="primary"
        className={classes.tabs}
      >
        <Tab
          value="week"
          label={t("tabs.week")}
          data-testid="agenda-tab-week"
        />
        {isAdmin && (
          <Tab
            value="settings"
            label={t("tabs.settings")}
            data-testid="agenda-tab-settings"
          />
        )}
      </Tabs>
      <div className={classes.body}>
        {tab === "week" && (
          <>
            <div className={classes.toolbar}>
              <IconButton
                size="small"
                onClick={() => setWeekStart(addDays(weekStart, -7))}
                data-testid="agenda-prev"
              >
                <ChevronLeftIcon />
              </IconButton>
              <Button
                size="small"
                onClick={() => setWeekStart(mondayOf(today))}
              >
                {t("today")}
              </Button>
              <IconButton
                size="small"
                onClick={() => setWeekStart(addDays(weekStart, 7))}
                data-testid="agenda-next"
              >
                <ChevronRightIcon />
              </IconButton>
              <Typography
                style={{ fontWeight: 600 }}
                data-testid="agenda-week-label"
              >
                {fmtDay(days[0])} – {fmtDay(days[6])}
              </Typography>
              <Box flex={1} />
              {(settings?.types || [])
                .filter(x => x.isActive)
                .map(x => (
                  <Chip
                    key={x.id}
                    size="small"
                    label={x.name}
                    style={{ background: TYPE_COLOR[x.key], color: "#fff" }}
                  />
                ))}
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={showCanceled}
                    onChange={e => setShowCanceled(e.target.checked)}
                  />
                }
                label={t("showCanceled")}
              />
            </div>
            <div className={classes.week} data-testid="agenda-week">
              {days.map(ds => {
                const list = visible.filter(r => dayOf(r.startAt) === ds);
                return (
                  <Paper
                    key={ds}
                    variant="outlined"
                    className={`${classes.day} ${ds === today ? classes.today : ""}`}
                    data-testid={`agenda-day-${ds}`}
                  >
                    <div className={classes.dayHead}>
                      {fmtDay(ds)} {list.length ? `· ${list.length}` : ""}
                    </div>
                    {!list.length && (
                      <div className={classes.muted}>{t("empty")}</div>
                    )}
                    {list.map(r => (
                      <Paper
                        key={r.id}
                        variant="outlined"
                        className={classes.card}
                        style={{
                          borderLeftColor: TYPE_COLOR[r.type?.key] || "#999",
                          opacity: r.status === "canceled" ? 0.5 : 1
                        }}
                        onClick={e =>
                          setMenu({ el: e.currentTarget, appointment: r })
                        }
                        data-testid={`appt-${r.id}`}
                      >
                        <div>
                          <span className={classes.time}>
                            {timeOf(r.startAt)}
                          </span>{" "}
                          {r.type?.name}
                        </div>
                        <div>{r.contact?.name}</div>
                        <div className={classes.muted}>
                          {[
                            r.car?.name,
                            r.consultant?.name,
                            r.staff?.name,
                            r.vehicle
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                        <Box
                          display="flex"
                          alignItems="center"
                          style={{ gap: 4, marginTop: 2 }}
                        >
                          <Chip
                            size="small"
                            label={t(`status.${r.status}`)}
                            style={{
                              height: 18,
                              fontSize: 11,
                              background: STATUS_COLOR[r.status],
                              color: "#fff"
                            }}
                          />
                          {r.createdByAgent && (
                            <span className={classes.muted}>🤖</span>
                          )}
                        </Box>
                      </Paper>
                    ))}
                  </Paper>
                );
              })}
            </div>
          </>
        )}
        {tab === "settings" && settings && (
          <AgendaSettings
            settings={settings}
            connections={connections}
            onChanged={loadSettings}
          />
        )}
      </div>
    </MainContainer>
  );
};

export default Agenda;
