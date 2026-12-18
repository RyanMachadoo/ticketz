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
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Paper,
  Select,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Tooltip,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import EditIcon from "@material-ui/icons/Edit";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import VisibilityIcon from "@material-ui/icons/VisibilityOutlined";
import ChatIcon from "@material-ui/icons/ChatBubbleOutline";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import ConfirmationModal from "../../components/ConfirmationModal";
import FollowUpRuleDialog, {
  TRIGGERS
} from "../../components/FollowUp/FollowUpRuleDialog";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * Follow-up da IA (18/12/2026): a IA retoma contato sozinha — lead novo sem
 * resposta, negócio parado, cliente que parou de responder e as tarefas que
 * ela mesma agendou. Regras com limites, histórico e clientes pausados.
 */

const t = (k, o) =>
  i18n.t(`followUp.${k}`, { ...o, interpolation: { escapeValue: false } });

const useStyles = makeStyles(theme => ({
  body: { flex: 1, overflowY: "auto", ...theme.scrollbarStyles },
  tabs: {
    marginBottom: theme.spacing(1.5),
    "& .MuiTab-root": { textTransform: "none", fontWeight: 600 }
  },
  card: {
    padding: theme.spacing(1.5, 2),
    marginBottom: theme.spacing(1.5),
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(2)
  },
  cardMain: { flex: 1, minWidth: 0 },
  name: { fontWeight: 700, fontSize: 15 },
  meta: { fontSize: 12.5, color: theme.palette.text.secondary, marginTop: 4 },
  warn: { fontSize: 12, color: "#B26A00", marginTop: 4 },
  chip: { marginLeft: 8 },
  summary: { maxWidth: 420, whiteSpace: "pre-wrap", fontSize: 13 },
  filters: {
    display: "flex",
    gap: theme.spacing(2),
    marginBottom: theme.spacing(1)
  }
}));

const fmt = d =>
  d
    ? new Date(d).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
      })
    : "—";

const delayText = m => {
  const n = Number(m) || 0;
  if (n && n % 1440 === 0) return `${n / 1440} ${t("units.days")}`;
  if (n && n % 60 === 0) return `${n / 60} ${t("units.hours")}`;
  return `${n} ${t("units.minutes")}`;
};

const STATUS_COLOR = {
  done: "#2E7D32",
  nothing: "#546E7A",
  skipped: "#B26A00",
  failed: "#C62828"
};

const StatusChip = ({ status }) => (
  <Chip
    size="small"
    label={t(`status.${status}`)}
    style={{ background: STATUS_COLOR[status] || "#777", color: "#fff" }}
  />
);

const FollowUp = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [tab, setTab] = useState("rules");
  const [rules, setRules] = useState([]);
  const [options, setOptions] = useState(null);
  const [dialog, setDialog] = useState(null); // { rule?, trigger? }
  const [menuEl, setMenuEl] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [preview, setPreview] = useState(null);
  const [actions, setActions] = useState({ actions: [], hasMore: false });
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ ruleId: "", status: "" });
  const [paused, setPaused] = useState([]);
  const timer = useRef(null);

  const loadRules = useCallback(async () => {
    try {
      const { data } = await api.get("/followup/rules");
      setRules(data);
    } catch (err) {
      toastError(err);
    }
  }, []);

  const loadActions = useCallback(
    async (p = 1) => {
      try {
        const { data } = await api.get("/followup/actions", {
          params: { ...filters, pageNumber: p }
        });
        setActions(prev =>
          p === 1
            ? data
            : { ...data, actions: [...prev.actions, ...data.actions] }
        );
        setPage(p);
      } catch (err) {
        toastError(err);
      }
    },
    [filters]
  );

  const loadPaused = useCallback(async () => {
    try {
      const { data } = await api.get("/followup/paused");
      setPaused(data);
    } catch (err) {
      toastError(err);
    }
  }, []);

  useEffect(() => {
    loadRules();
    api
      .get("/followup/options")
      .then(({ data }) => setOptions(data))
      .catch(toastError);
  }, [loadRules]);

  useEffect(() => {
    if (tab === "history") loadActions(1);
    if (tab === "paused") loadPaused();
  }, [tab, loadActions, loadPaused]);

  useEffect(() => {
    const socket = socketManager.GetSocket(user.companyId);
    const refresh = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        loadRules();
        if (tab === "history") loadActions(1);
        if (tab === "paused") loadPaused();
      }, 600);
    };
    socket.on(`company-${user.companyId}-followUp`, refresh);
    return () => {
      clearTimeout(timer.current);
      socket.disconnect();
    };
  }, [socketManager, user.companyId, loadRules, loadActions, loadPaused, tab]);

  const toggle = async (rule, isActive) => {
    try {
      await api.put(`/followup/rules/${rule.id}`, { isActive });
      loadRules();
    } catch (err) {
      toastError(err);
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/followup/rules/${confirm.id}`);
      toast.success(t("deleted"));
      loadRules();
    } catch (err) {
      toastError(err);
    } finally {
      setConfirm(null);
    }
  };

  const openPreview = async rule => {
    try {
      const { data } = await api.get(`/followup/rules/${rule.id}/preview`);
      setPreview({ rule, ...data });
    } catch (err) {
      toastError(err);
    }
  };

  const resume = async contact => {
    try {
      await api.put(`/followup/contacts/${contact.id}`, { paused: false });
      loadPaused();
    } catch (err) {
      toastError(err);
    }
  };

  const hasTaskRule = rules.some(r => r.trigger === "agent_task");

  return (
    <MainContainer>
      <ConfirmationModal
        title={confirm ? t("confirmDelete", { name: confirm.name }) : ""}
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={remove}
      >
        {t("confirmDeleteHint")}
      </ConfirmationModal>
      <FollowUpRuleDialog
        open={!!dialog}
        rule={dialog?.rule}
        trigger={dialog?.trigger}
        options={options}
        onClose={() => setDialog(null)}
        onSaved={() => {
          setDialog(null);
          loadRules();
        }}
      />
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={e => setMenuEl(e.currentTarget)}
            data-testid="followup-new"
          >
            {t("newRule")}
          </Button>
          <Menu
            anchorEl={menuEl}
            open={!!menuEl}
            onClose={() => setMenuEl(null)}
          >
            {TRIGGERS.filter(tr => tr !== "agent_task" || !hasTaskRule).map(
              tr => (
                <MenuItem
                  key={tr}
                  onClick={() => {
                    setMenuEl(null);
                    setDialog({ trigger: tr });
                  }}
                  data-testid={`followup-new-${tr}`}
                  style={{
                    display: "block",
                    maxWidth: 420,
                    whiteSpace: "normal"
                  }}
                >
                  <Typography style={{ fontWeight: 600 }}>
                    {t(`triggers.${tr}.name`)}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {t(`triggers.${tr}.desc`)}
                  </Typography>
                </MenuItem>
              )
            )}
          </Menu>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Typography
        variant="body2"
        color="textSecondary"
        style={{ marginBottom: 8, maxWidth: 980 }}
      >
        {t("hint")}
      </Typography>
      <Tabs
        value={tab}
        onChange={(e, v) => setTab(v)}
        indicatorColor="primary"
        textColor="primary"
        className={classes.tabs}
      >
        <Tab value="rules" label={t("tabs.rules")} data-testid="fu-tab-rules" />
        <Tab
          value="history"
          label={t("tabs.history")}
          data-testid="fu-tab-history"
        />
        <Tab
          value="paused"
          label={t("tabs.paused")}
          data-testid="fu-tab-paused"
        />
      </Tabs>
      <div className={classes.body}>
        {tab === "rules" && (
          <>
            {!rules.length && (
              <Typography color="textSecondary" data-testid="fu-empty">
                {t("empty")}
              </Typography>
            )}
            {rules.map(r => (
              <Paper
                key={r.id}
                variant="outlined"
                className={classes.card}
                data-testid={`fu-rule-${r.id}`}
              >
                <div className={classes.cardMain}>
                  <span className={classes.name}>{r.name}</span>
                  <Chip
                    size="small"
                    className={classes.chip}
                    label={t(`triggers.${r.trigger}.name`)}
                  />
                  <div className={classes.meta}>
                    🤖 {r.agent?.name || "—"}
                    {r.trigger !== "agent_task" &&
                      ` · ${t("meta.after", { delay: delayText(r.delayMinutes) })}`}
                    {r.pipeline
                      ? ` · ${t("meta.pipeline", { name: r.pipeline.name })}`
                      : ""}
                    {r.whatsapp ? ` · ${r.whatsapp.name}` : ""}
                  </div>
                  <div className={classes.meta}>
                    {t("meta.today", { n: r.sentToday, limit: r.dailyLimit })}
                    {r.trigger !== "agent_task" &&
                      ` · ${t("meta.limits", {
                        attempts: r.maxAttempts,
                        interval:
                          r.minIntervalHours % 24 === 0
                            ? `${r.minIntervalHours / 24} ${t("units.days")}`
                            : `${r.minIntervalHours} ${t("units.hours")}`
                      })}`}
                    {r.lastRunAt
                      ? ` · ${t("meta.lastRun", { at: fmt(r.lastRunAt) })}`
                      : ""}
                  </div>
                  {!r.templateName && (
                    <div className={classes.warn} data-testid="fu-no-template">
                      {t("noTemplateWarn")}
                    </div>
                  )}
                  {r.agent && !r.agent.isActive && (
                    <div className={classes.warn}>{t("agentInactiveWarn")}</div>
                  )}
                </div>
                <Tooltip title={r.isActive ? t("on") : t("off")}>
                  <Switch
                    color="primary"
                    checked={r.isActive}
                    onChange={e => toggle(r, e.target.checked)}
                    inputProps={{ "data-testid": `fu-toggle-${r.id}` }}
                  />
                </Tooltip>
                <Tooltip title={t("preview")}>
                  <IconButton
                    size="small"
                    onClick={() => openPreview(r)}
                    data-testid={`fu-preview-${r.id}`}
                  >
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={t("edit")}>
                  <IconButton
                    size="small"
                    onClick={() => setDialog({ rule: r })}
                    data-testid={`fu-edit-${r.id}`}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={t("delete")}>
                  <IconButton size="small" onClick={() => setConfirm(r)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Paper>
            ))}
          </>
        )}

        {tab === "history" && (
          <>
            <div className={classes.filters}>
              <FormControl
                variant="outlined"
                margin="dense"
                style={{ minWidth: 220 }}
              >
                <InputLabel>{t("f.rule")}</InputLabel>
                <Select
                  value={filters.ruleId}
                  label={t("f.rule")}
                  onChange={e =>
                    setFilters({ ...filters, ruleId: e.target.value })
                  }
                >
                  <MenuItem value="">
                    <em>{t("all")}</em>
                  </MenuItem>
                  {rules.map(r => (
                    <MenuItem key={r.id} value={r.id}>
                      {r.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl
                variant="outlined"
                margin="dense"
                style={{ minWidth: 200 }}
              >
                <InputLabel>{t("f.result")}</InputLabel>
                <Select
                  value={filters.status}
                  label={t("f.result")}
                  onChange={e =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                  data-testid="fu-filter-status"
                >
                  <MenuItem value="">
                    <em>{t("all")}</em>
                  </MenuItem>
                  {["done", "nothing", "skipped", "failed"].map(s => (
                    <MenuItem key={s} value={s}>
                      {t(`status.${s}`)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
            <Paper variant="outlined">
              <Table size="small" data-testid="fu-history">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("col.when")}</TableCell>
                    <TableCell>{t("col.client")}</TableCell>
                    <TableCell>{t("col.rule")}</TableCell>
                    <TableCell>{t("col.result")}</TableCell>
                    <TableCell>{t("col.summary")}</TableCell>
                    <TableCell>{t("col.notified")}</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!actions.actions.length && (
                    <TableRow>
                      <TableCell colSpan={7}>
                        <Typography color="textSecondary">
                          {t("emptyHistory")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {actions.actions.map(a => (
                    <TableRow key={a.id}>
                      <TableCell style={{ whiteSpace: "nowrap" }}>
                        {fmt(a.createdAt)}
                      </TableCell>
                      <TableCell>
                        {a.contact?.name || "—"}
                        <div className={classes.meta}>{a.contact?.number}</div>
                      </TableCell>
                      <TableCell>
                        {a.rule?.name || t(`triggers.${a.trigger}.name`)}
                        {a.deal && (
                          <div className={classes.meta}>{a.deal.title}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusChip status={a.status} />
                        {a.kind !== "none" && (
                          <div className={classes.meta}>
                            {t(`kind.${a.kind}`)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className={classes.summary}>
                        {a.summary}
                      </TableCell>
                      <TableCell>{a.notifiedUser?.name || "—"}</TableCell>
                      <TableCell>
                        {a.ticketUuid && (
                          <Tooltip title={t("openChat")}>
                            <IconButton
                              size="small"
                              onClick={() =>
                                history.push(`/tickets/${a.ticketUuid}`)
                              }
                            >
                              <ChatIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
            {actions.hasMore && (
              <Box textAlign="center" mt={1}>
                <Button onClick={() => loadActions(page + 1)}>
                  {t("loadMore")}
                </Button>
              </Box>
            )}
          </>
        )}

        {tab === "paused" && (
          <Paper variant="outlined">
            <Typography
              variant="body2"
              color="textSecondary"
              style={{ padding: 12 }}
            >
              {t("pausedHint")}
            </Typography>
            <Table size="small" data-testid="fu-paused">
              <TableBody>
                {!paused.length && (
                  <TableRow>
                    <TableCell>
                      <Typography color="textSecondary">
                        {t("emptyPaused")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {paused.map(c => (
                  <TableRow key={c.id}>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.number}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        color="primary"
                        onClick={() => resume(c)}
                        data-testid={`fu-resume-${c.id}`}
                      >
                        {t("resume")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
      </div>

      <Dialog
        open={!!preview}
        onClose={() => setPreview(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t("previewTitle", { name: preview?.rule?.name || "" })}
        </DialogTitle>
        <DialogContent dividers data-testid="fu-preview-dialog">
          <Typography variant="body2" color="textSecondary" gutterBottom>
            {preview?.insideWindow
              ? t("previewInside")
              : t("previewOutside", { at: fmt(preview?.nextWindowAt) })}
          </Typography>
          {!preview?.rule?.isActive && (
            <Typography
              variant="body2"
              style={{ color: "#B26A00" }}
              gutterBottom
            >
              {t("previewInactive")}
            </Typography>
          )}
          {preview && !preview.candidates.length && (
            <Typography color="textSecondary">{t("previewEmpty")}</Typography>
          )}
          {(preview?.candidates || []).map((c, i) => (
            <Box key={i} py={0.75} borderBottom="1px solid rgba(0,0,0,0.08)">
              <Typography variant="body2" style={{ fontWeight: 600 }}>
                {c.contact?.name || "—"}{" "}
                <span style={{ fontWeight: 400, opacity: 0.7 }}>
                  {c.contact?.number}
                </span>
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {c.title || c.deal?.title || ""}
                {c.title || c.deal ? " · " : ""}
                {t("previewSince", { at: fmt(c.since) })}
                {c.attempts
                  ? ` · ${t("previewAttempts", { n: c.attempts })}`
                  : ""}
              </Typography>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreview(null)}>{t("close")}</Button>
        </DialogActions>
      </Dialog>
    </MainContainer>
  );
};

export default FollowUp;
