import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@material-ui/core";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import InfoOutlinedIcon from "@material-ui/icons/InfoOutlined";
import WarningIcon from "@material-ui/icons/Warning";
import ErrorIcon from "@material-ui/icons/Error";
import RefreshIcon from "@material-ui/icons/Refresh";
import PowerSettingsNewIcon from "@material-ui/icons/PowerSettingsNew";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import ConfirmationModal from "../../components/ConfirmationModal";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import HumanCrmConfig from "./HumanCrmConfig";

/**
 * Central da IA (18/12/2026): liga/desliga toda a IA (chave geral) e cada
 * função, mostrando o que está funcionando e o que falta configurar.
 */

const t = (k, o) =>
  i18n.t(`aiControl.${k}`, { ...o, interpolation: { escapeValue: false } });

const STATUS = {
  ok: { color: "#2E7D32", bg: "rgba(46,125,50,0.10)" },
  warn: { color: "#B26A00", bg: "rgba(178,106,0,0.10)" },
  error: { color: "#C62828", bg: "rgba(198,40,40,0.10)" },
  off: { color: "#607D8B", bg: "rgba(96,125,139,0.12)" }
};

const LEVEL_ICON = {
  ok: <CheckCircleIcon style={{ color: "#2E7D32" }} fontSize="small" />,
  info: <InfoOutlinedIcon style={{ color: "#607D8B" }} fontSize="small" />,
  warn: <WarningIcon style={{ color: "#B26A00" }} fontSize="small" />,
  error: <ErrorIcon style={{ color: "#C62828" }} fontSize="small" />
};

const FEATURE_LINK = {
  attendance: "/ai-agents",
  systemActions: "/ai-agents",
  followUp: "/followup",
  flows: "/flows"
};

const useStyles = makeStyles(theme => ({
  body: {
    flex: 1,
    overflowY: "auto",
    paddingBottom: 24,
    ...theme.scrollbarStyles
  },
  master: {
    padding: theme.spacing(2, 2.5),
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(2),
    marginBottom: theme.spacing(2),
    borderLeft: "6px solid"
  },
  masterTitle: { fontSize: 18, fontWeight: 700 },
  card: {
    padding: theme.spacing(2),
    height: "100%",
    display: "flex",
    flexDirection: "column"
  },
  cardHead: { display: "flex", alignItems: "center", gap: theme.spacing(1) },
  cardTitle: { fontWeight: 700, fontSize: 15, flex: 1 },
  desc: {
    fontSize: 13,
    color: theme.palette.text.secondary,
    margin: theme.spacing(0.5, 0, 1)
  },
  item: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
    padding: "4px 0",
    fontSize: 13
  },
  itemText: { flex: 1 },
  section: {
    marginTop: theme.spacing(3),
    marginBottom: theme.spacing(1),
    fontWeight: 700
  },
  muted: { fontSize: 12, color: theme.palette.text.secondary }
}));

const fmt = d =>
  d
    ? new Date(d).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
      })
    : "";

const AIControl = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  const timer = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data: d } = await api.get("/ai-control");
      setData(d);
    } catch (err) {
      toastError(err);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = socketManager.GetSocket(user.companyId);
    const refresh = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(load, 500);
    };
    socket.on(`company-${user.companyId}-aiControl`, refresh);
    socket.on(`company-${user.companyId}-followUp`, refresh);
    socket.on(`company-${user.companyId}-crmWatch`, refresh);
    return () => {
      clearTimeout(timer.current);
      socket.disconnect();
    };
  }, [socketManager, user.companyId, load]);

  const save = async patch => {
    setBusy(true);
    try {
      await api.put("/ai-control", patch);
      await load();
      if (patch.master !== undefined)
        toast.success(patch.master ? t("masterOnToast") : t("masterOffToast"));
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(false);
    }
  };

  const toggleAgent = async (agent, isActive) => {
    try {
      await api.put(`/ai-control/agents/${agent.id}`, { isActive });
      await load();
    } catch (err) {
      toastError(err);
    }
  };

  if (!data) {
    return (
      <MainContainer>
        <MainHeader>
          <Title>{t("title")}</Title>
        </MainHeader>
      </MainContainer>
    );
  }

  const { state } = data;
  const masterColor = state.master ? "#2E7D32" : "#C62828";

  const statusLabel = f => {
    if (f.status === "off")
      return f.enabled ? t("status.offByMaster") : t("status.off");
    return t(`status.${f.status}`);
  };

  return (
    <MainContainer>
      <ConfirmationModal
        title={t("confirmOffTitle")}
        open={confirmOff}
        onClose={() => setConfirmOff(false)}
        onConfirm={() => save({ master: false })}
      >
        {t("confirmOffText")}
      </ConfirmationModal>
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            startIcon={<RefreshIcon />}
            onClick={load}
            data-testid="aic-refresh"
          >
            {t("refresh")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <div className={classes.body}>
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ marginBottom: 12, maxWidth: 980 }}
        >
          {t("hint")}
        </Typography>

        <Paper
          variant="outlined"
          className={classes.master}
          style={{ borderLeftColor: masterColor }}
          data-testid="aic-master"
        >
          <PowerSettingsNewIcon style={{ color: masterColor, fontSize: 36 }} />
          <Box flex={1}>
            <div className={classes.masterTitle}>
              {state.master ? t("masterOn") : t("masterOff")}
            </div>
            <div className={classes.muted}>
              {state.master ? t("masterOnHint") : t("masterOffHint")}
              {state.updatedAt
                ? ` · ${t("lastChange", {
                    name: state.updatedBy?.name || "-",
                    at: fmt(state.updatedAt)
                  })}`
                : ""}
            </div>
          </Box>
          <Switch
            color="primary"
            checked={state.master}
            disabled={busy}
            onChange={e =>
              e.target.checked ? save({ master: true }) : setConfirmOff(true)
            }
            inputProps={{ "data-testid": "aic-master-switch" }}
          />
        </Paper>

        <Grid container spacing={2}>
          {data.features.map(f => {
            const st = STATUS[f.status] || STATUS.off;
            return (
              <Grid item xs={12} md={6} key={f.key}>
                <Paper
                  variant="outlined"
                  className={classes.card}
                  data-testid={`aic-feature-${f.key}`}
                >
                  <div className={classes.cardHead}>
                    <span className={classes.cardTitle}>
                      {t(`features.${f.key}.title`)}
                    </span>
                    <Chip
                      size="small"
                      label={statusLabel(f)}
                      style={{
                        color: st.color,
                        background: st.bg,
                        fontWeight: 600
                      }}
                      data-testid={`aic-status-${f.key}`}
                    />
                    <Switch
                      color="primary"
                      checked={f.enabled}
                      disabled={busy}
                      onChange={e =>
                        save({ features: { [f.key]: e.target.checked } })
                      }
                      inputProps={{ "data-testid": `aic-switch-${f.key}` }}
                    />
                  </div>
                  <div className={classes.desc}>
                    {t(`features.${f.key}.desc`)}
                  </div>
                  <Box flex={1}>
                    {f.items.map((it, i) => (
                      <div className={classes.item} key={i}>
                        {LEVEL_ICON[it.level]}
                        <span className={classes.itemText}>
                          {t(`diag.${it.code}`, it.params || {})}
                        </span>
                        {it.link && it.level !== "ok" && (
                          <Button
                            size="small"
                            color="primary"
                            onClick={() => history.push(it.link)}
                          >
                            {t("fix")}
                          </Button>
                        )}
                      </div>
                    ))}
                  </Box>
                  {f.key === "humanCrm" ? (
                    <HumanCrmConfig
                      watch={state.watch}
                      queues={data.queues}
                      agents={data.agents}
                      busy={busy}
                      onSave={watch => save({ watch })}
                    />
                  ) : (
                    <Box textAlign="right" mt={1}>
                      <Button
                        size="small"
                        onClick={() => history.push(FEATURE_LINK[f.key])}
                      >
                        {t("configure")}
                      </Button>
                    </Box>
                  )}
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        <Typography className={classes.section}>{t("agentsTitle")}</Typography>
        <Paper variant="outlined">
          <Table size="small" data-testid="aic-agents">
            <TableHead>
              <TableRow>
                <TableCell>{t("col.agent")}</TableCell>
                <TableCell>{t("col.usedIn")}</TableCell>
                <TableCell>{t("col.actions")}</TableCell>
                <TableCell>{t("col.key")}</TableCell>
                <TableCell align="right">{t("col.active")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!data.agents.length && (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography color="textSecondary">
                      {t("noAgents")}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {data.agents.map(a => (
                <TableRow key={a.id}>
                  <TableCell>
                    <b>🤖 {a.name}</b>
                    <div
                      className={classes.muted}
                      style={a.modelRetired ? { color: "#C62828" } : undefined}
                    >
                      {a.model}
                      {a.modelRetired && ` (${t("modelRetired")})`}
                    </div>
                  </TableCell>
                  <TableCell>
                    {a.usedIn.length ? (
                      a.usedIn.map(u => (
                        <Chip
                          key={u}
                          size="small"
                          label={u}
                          style={{ margin: 2 }}
                        />
                      ))
                    ) : (
                      <span className={classes.muted}>{t("notUsed")}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {a.actions
                      ? t("actionsOn", { n: a.actions })
                      : t("actionsOff")}
                  </TableCell>
                  <TableCell>
                    {a.hasKey ? (
                      LEVEL_ICON.ok
                    ) : (
                      <span style={{ color: "#C62828", fontSize: 13 }}>
                        {t("noKey")}
                      </span>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Switch
                      size="small"
                      color="primary"
                      checked={a.isActive}
                      onChange={e => toggleAgent(a, e.target.checked)}
                      inputProps={{ "data-testid": `aic-agent-${a.id}` }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        {!!state.history.length && (
          <>
            <Typography className={classes.section}>
              {t("historyTitle")}
            </Typography>
            <Paper
              variant="outlined"
              style={{ padding: 12 }}
              data-testid="aic-history"
            >
              {state.history.map((h, i) => (
                <div
                  key={i}
                  className={classes.muted}
                  style={{ padding: "2px 0" }}
                >
                  {fmt(h.at)} · {h.userName}{" "}
                  {h.enabled ? t("turnedOn") : t("turnedOff")}{" "}
                  <b>
                    {h.target === "master"
                      ? t("masterName")
                      : t(`features.${h.target}.title`)}
                  </b>
                </div>
              ))}
            </Paper>
          </>
        )}
      </div>
    </MainContainer>
  );
};

export default AIControl;
