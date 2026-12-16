import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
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
  Tooltip,
  Typography
} from "@material-ui/core";
import { ToggleButton, ToggleButtonGroup } from "@material-ui/lab";
import WarningRoundedIcon from "@material-ui/icons/WarningRounded";
import StarRoundedIcon from "@material-ui/icons/StarRounded";
import { toast } from "react-toastify";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import LostReasonDialog from "../../components/Crm/LostReasonDialog";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";

const t = (k, o) =>
  i18n.t(`visits.${k}`, { ...o, interpolation: { escapeValue: false } });
const todayBRT = () =>
  new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
const hour = d =>
  new Date(d).toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit"
  });
const phone = n => {
  const d = String(n || "").replace(/\D/g, "");
  const l = d.startsWith("55") && d.length >= 12 ? d.slice(2) : d;
  return l.length === 11
    ? `(${l.slice(0, 2)}) ${l.slice(2, 7)}-${l.slice(7)}`
    : l.length === 10
      ? `(${l.slice(0, 2)}) ${l.slice(2, 6)}-${l.slice(6)}`
      : d;
};
const STATUS_COLOR = { open: "#0EA5E9", won: "#16A34A", lost: "#DC2626" };
const EMPTY_FORM = {
  numero: "",
  nome: "",
  documento: "",
  pipelineId: "",
  interest: "",
  notes: "",
  mode: "rotation",
  userId: ""
};

const useStyles = makeStyles(theme => ({
  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(260px, 340px) 1fr",
    gap: theme.spacing(2),
    marginBottom: theme.spacing(2),
    [theme.breakpoints.down("sm")]: { gridTemplateColumns: "1fr" }
  },
  card: {
    padding: theme.spacing(2),
    borderRadius: 14,
    border: `1px solid ${theme.palette.divider}`
  },
  cardTitle: { fontWeight: 650, marginBottom: theme.spacing(1) },
  seller: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: theme.spacing(0.75, 1),
    borderRadius: 10,
    "&:not(:last-child)": { marginBottom: 4 }
  },
  next: {
    background: alpha(theme.palette.primary.main, 0.1),
    border: `1px solid ${alpha(theme.palette.primary.main, 0.35)}`
  },
  pos: {
    width: 22,
    height: 22,
    borderRadius: 11,
    fontSize: 12,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: theme.palette.action.selected
  },
  form: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: theme.spacing(1, 1.5),
    [theme.breakpoints.down("xs")]: { gridTemplateColumns: "1fr" }
  },
  full: { gridColumn: "1 / -1" },
  owner: {
    gridColumn: "1 / -1",
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: theme.spacing(1, 1.5),
    borderRadius: 10,
    background: alpha("#F59E0B", 0.12),
    fontSize: 13.5
  },
  filters: {
    display: "flex",
    gap: theme.spacing(1),
    alignItems: "center",
    flexWrap: "wrap"
  },
  paper: {
    flex: 1,
    padding: theme.spacing(2),
    overflowY: "auto",
    ...theme.scrollbarStyles
  }
}));

/**
 * Visitas na loja (16/12/2026). A recepção registra o cliente e distribui
 * pela escala do dia (presentes) ou para o vendedor da carteira
 * (preferencial). Vendedores veem as próprias visitas e marcam o resultado.
 */
const Visits = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const canReceive = user?.profile === "admin" || !!user?.isReception;
  const canSeeAll = canReceive;
  const [date, setDate] = useState(todayBRT());
  const [sellerFilter, setSellerFilter] = useState("");
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scale, setScale] = useState({ sellers: [], queue: [], next: null });
  const [users, setUsers] = useState([]);
  const [pipelines, setPipelines] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [lookup, setLookup] = useState(null);
  const [saving, setSaving] = useState(false);
  const [lostFor, setLostFor] = useState(null);
  const reloadTimer = useRef(null);

  const loadVisits = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/visits", {
        params: { from: date, to: date, userId: sellerFilter || undefined }
      });
      setVisits(data.visits || []);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  }, [date, sellerFilter]);

  const loadScale = useCallback(async () => {
    try {
      const { data } = await api.get("/visits/sellers");
      setScale(data);
    } catch (err) {
      toastError(err);
    }
  }, []);

  useEffect(() => {
    loadVisits();
  }, [loadVisits]);

  useEffect(() => {
    loadScale();
    api
      .get("/crm/pipelines")
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data.pipelines || [];
        setPipelines(list);
        setForm(f => ({ ...f, pipelineId: f.pipelineId || list[0]?.id || "" }));
      })
      .catch(() => setPipelines([]));
    if (canReceive) {
      api
        .get("/users/list")
        .then(({ data }) => setUsers(Array.isArray(data) ? data : []))
        .catch(() => setUsers([]));
    }
  }, [loadScale, canReceive]);

  useEffect(() => {
    if (!user?.companyId) return undefined;
    const socket = socketManager.GetSocket(user.companyId);
    const refresh = () => {
      clearTimeout(reloadTimer.current);
      reloadTimer.current = setTimeout(() => {
        loadVisits();
        loadScale();
      }, 400);
    };
    socket.on("storeVisit", refresh);
    socket.on("crmDeal", refresh);
    return () => {
      clearTimeout(reloadTimer.current);
      socket.disconnect();
    };
  }, [user, socketManager, loadVisits, loadScale]);

  const sellerName = id =>
    (scale.sellers.find(s => s.id === id) || users.find(u => u.id === id) || {})
      .name || "";

  const togglePresence = async (seller, present) => {
    try {
      const { data } = await api.put(`/visits/sellers/${seller.id}/presence`, {
        present
      });
      setScale(data);
    } catch (err) {
      toastError(err);
    }
  };

  const doLookup = async () => {
    const digits = form.numero.replace(/\D/g, "");
    if (digits.length < 10) {
      setLookup(null);
      return;
    }
    try {
      const { data } = await api.get("/visits/lookup", {
        params: { numero: digits }
      });
      setLookup(data);
      if (data.found) {
        setForm(f => ({
          ...f,
          nome: f.nome || data.contact.name || "",
          documento: f.documento || data.contact.document || "",
          ...(data.owner ? { mode: "preferred", userId: data.owner.id } : {})
        }));
      }
    } catch (err) {
      toastError(err);
    }
  };

  const submit = async () => {
    setSaving(true);
    try {
      const { data } = await api.post("/visits", {
        ...form,
        userId: form.mode === "preferred" ? form.userId : undefined
      });
      if (data.notice?.ok) {
        toast.success(t("toasts.sent", { name: data.seller.name }));
      } else {
        toast.warning(
          t("toasts.noNotice", {
            name: data.seller.name,
            error: data.notice?.error || "-"
          })
        );
      }
      if (data.owner?.kept && data.owner.name !== data.seller.name) {
        toast.info(t("toasts.ownerKept", { owner: data.owner.name }));
      }
      setForm({ ...EMPTY_FORM, pipelineId: form.pipelineId });
      setLookup(null);
      loadVisits();
      loadScale();
    } catch (err) {
      toastError(err);
    }
    setSaving(false);
  };

  const close = async (visit, status, lostReason) => {
    try {
      await api.put(`/visits/${visit.id}/close`, { status, lostReason });
      toast.success(t(status === "won" ? "toasts.won" : "toasts.lost"));
      loadVisits();
    } catch (err) {
      toastError(err);
    }
  };

  const lostReasons =
    (pipelines.find(p => p.id === lostFor?.pipelineId) || {}).lostReasons || [];
  const sellersOptions = users.filter(u => u.isSeller);
  const canSubmit =
    form.numero.replace(/\D/g, "").length >= 10 &&
    form.nome.trim() &&
    form.pipelineId &&
    (form.mode === "rotation" ? !!scale.next : !!form.userId);

  return (
    <MainContainer>
      <LostReasonDialog
        open={!!lostFor}
        reasons={lostReasons}
        onCancel={() => setLostFor(null)}
        onConfirm={reason => {
          const v = lostFor;
          setLostFor(null);
          close(v, "lost", reason);
        }}
      />
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <div className={classes.filters}>
            <TextField
              type="date"
              size="small"
              variant="outlined"
              label={t("date")}
              value={date}
              onChange={e => setDate(e.target.value || todayBRT())}
              InputLabelProps={{ shrink: true }}
            />
            {canSeeAll && (
              <FormControl
                size="small"
                variant="outlined"
                style={{ minWidth: 170 }}
              >
                <InputLabel>{t("seller")}</InputLabel>
                <Select
                  label={t("seller")}
                  value={sellerFilter}
                  onChange={e => setSellerFilter(e.target.value)}
                >
                  <MenuItem value="">{t("allSellers")}</MenuItem>
                  {scale.sellers.map(s => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </div>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Paper className={classes.paper} variant="outlined">
        {canReceive && (
          <div className={classes.grid}>
            <Paper className={classes.card} elevation={0} data-testid="scale">
              <Typography className={classes.cardTitle}>
                {t("scaleTitle")}
              </Typography>
              <Typography
                variant="caption"
                color="textSecondary"
                display="block"
                style={{ marginBottom: 8 }}
              >
                {t("scaleHint")}
              </Typography>
              {scale.sellers.map(s => {
                const pos = scale.queue.indexOf(s.id);
                const isNext = scale.next?.id === s.id;
                return (
                  <div
                    key={s.id}
                    className={`${classes.seller} ${isNext ? classes.next : ""}`}
                    data-testid={`seller-${s.id}`}
                  >
                    <span className={classes.pos}>
                      {pos >= 0 ? pos + 1 : "–"}
                    </span>
                    <Box flex={1}>
                      <Typography variant="body2" style={{ fontWeight: 500 }}>
                        {s.name}
                      </Typography>
                      {isNext && (
                        <Typography variant="caption" color="primary">
                          {t("nextTurn")}
                        </Typography>
                      )}
                    </Box>
                    {!s.hasWhatsapp && (
                      <Tooltip title={t("noWhatsapp")}>
                        <WarningRoundedIcon
                          style={{ color: "#F59E0B", fontSize: 18 }}
                        />
                      </Tooltip>
                    )}
                    <Tooltip title={t(s.present ? "present" : "absent")}>
                      <Switch
                        size="small"
                        color="primary"
                        checked={s.present}
                        onChange={e => togglePresence(s, e.target.checked)}
                        inputProps={{ "data-testid": `presence-${s.id}` }}
                      />
                    </Tooltip>
                  </div>
                );
              })}
              {!scale.sellers.length && (
                <Typography variant="body2" color="textSecondary">
                  {t("noSellers")}
                </Typography>
              )}
            </Paper>

            <Paper
              className={classes.card}
              elevation={0}
              data-testid="visit-form"
            >
              <Typography className={classes.cardTitle}>
                {t("formTitle")}
              </Typography>
              <div className={classes.form}>
                <TextField
                  label={t("fields.numero")}
                  value={form.numero}
                  onChange={e => setForm({ ...form, numero: e.target.value })}
                  onBlur={doLookup}
                  placeholder="(16) 99999-9999"
                  variant="outlined"
                  size="small"
                  required
                  inputProps={{ "data-testid": "visit-phone" }}
                />
                <TextField
                  label={t("fields.nome")}
                  value={form.nome}
                  onChange={e => setForm({ ...form, nome: e.target.value })}
                  variant="outlined"
                  size="small"
                  required
                  inputProps={{ "data-testid": "visit-name" }}
                />
                {lookup?.found && (
                  <div className={classes.owner} data-testid="visit-owner">
                    <StarRoundedIcon style={{ color: "#F59E0B" }} />
                    <span>
                      {lookup.owner
                        ? t("ownerOf", { name: lookup.owner.name })
                        : t("knownNoOwner")}
                      {lookup.visits?.length
                        ? ` · ${t("previousVisits", { n: lookup.visits.length })}`
                        : ""}
                    </span>
                  </div>
                )}
                <TextField
                  label={t("fields.documento")}
                  value={form.documento}
                  onChange={e =>
                    setForm({ ...form, documento: e.target.value })
                  }
                  variant="outlined"
                  size="small"
                />
                <FormControl variant="outlined" size="small">
                  <InputLabel>{t("fields.pipeline")}</InputLabel>
                  <Select
                    label={t("fields.pipeline")}
                    value={form.pipelineId}
                    onChange={e =>
                      setForm({ ...form, pipelineId: e.target.value })
                    }
                  >
                    {pipelines.map(p => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  className={classes.full}
                  label={t("fields.interest")}
                  value={form.interest}
                  onChange={e => setForm({ ...form, interest: e.target.value })}
                  placeholder={t("fields.interestPlaceholder")}
                  variant="outlined"
                  size="small"
                />
                <Box
                  className={classes.full}
                  style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                    flexWrap: "wrap"
                  }}
                >
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={form.mode}
                    onChange={(_, v) => v && setForm({ ...form, mode: v })}
                  >
                    <ToggleButton value="rotation" data-testid="mode-rotation">
                      {t("rotation")}
                      {scale.next ? ` · ${scale.next.name.split(" ")[0]}` : ""}
                    </ToggleButton>
                    <ToggleButton
                      value="preferred"
                      data-testid="mode-preferred"
                    >
                      {t("preferred")}
                    </ToggleButton>
                  </ToggleButtonGroup>
                  {form.mode === "preferred" && (
                    <FormControl
                      variant="outlined"
                      size="small"
                      style={{ minWidth: 200 }}
                    >
                      <InputLabel>{t("seller")}</InputLabel>
                      <Select
                        label={t("seller")}
                        value={form.userId}
                        onChange={e =>
                          setForm({ ...form, userId: e.target.value })
                        }
                        data-testid="visit-seller"
                      >
                        {(sellersOptions.length ? sellersOptions : users).map(
                          u => (
                            <MenuItem key={u.id} value={u.id}>
                              {u.name}
                            </MenuItem>
                          )
                        )}
                      </Select>
                    </FormControl>
                  )}
                  {form.mode === "rotation" && !scale.next && (
                    <Typography variant="caption" color="error">
                      {t("nobodyPresent")}
                    </Typography>
                  )}
                </Box>
                <TextField
                  className={classes.full}
                  label={t("fields.notes")}
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  variant="outlined"
                  size="small"
                  multiline
                  minRows={2}
                />
                <Box
                  className={classes.full}
                  style={{ display: "flex", justifyContent: "flex-end" }}
                >
                  <Button
                    color="primary"
                    variant="contained"
                    disabled={!canSubmit || saving}
                    onClick={submit}
                    startIcon={saving ? <CircularProgress size={16} /> : null}
                    data-testid="visit-submit"
                  >
                    {t("submit")}
                  </Button>
                </Box>
              </div>
            </Paper>
          </div>
        )}

        <Typography className={classes.cardTitle}>
          {t("listTitle", { n: visits.length })}
          {loading && <CircularProgress size={14} style={{ marginLeft: 8 }} />}
        </Typography>
        <Table size="small" data-testid="visits-table">
          <TableHead>
            <TableRow>
              <TableCell>{t("cols.time")}</TableCell>
              <TableCell>{t("cols.client")}</TableCell>
              <TableCell>{t("cols.seller")}</TableCell>
              <TableCell>{t("cols.distribution")}</TableCell>
              <TableCell>{t("cols.interest")}</TableCell>
              <TableCell>{t("cols.deal")}</TableCell>
              <TableCell>{t("cols.status")}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {visits.map(v => {
              const canClose =
                v.status === "open" && (canSeeAll || v.userId === user.id);
              return (
                <TableRow key={v.id} hover>
                  <TableCell>{hour(v.visitedAt)}</TableCell>
                  <TableCell>
                    <Typography variant="body2" style={{ fontWeight: 500 }}>
                      {v.contact?.name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {phone(v.contact?.number)}
                    </Typography>
                  </TableCell>
                  <TableCell>{v.user?.name || "–"}</TableCell>
                  <TableCell>
                    {t(v.mode === "preferred" ? "preferred" : "rotation")}
                    {v.ownerKept && (
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        display="block"
                      >
                        {t("ownerKeptShort", {
                          name: sellerName(v.contact?.walletUserId) || "-"
                        })}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>{v.interest || "–"}</TableCell>
                  <TableCell>
                    {v.deal ? (
                      <Chip
                        size="small"
                        label={`${v.deal.pipeline?.name || ""} · ${v.deal.stage?.name || ""}`}
                        style={{
                          background: alpha(
                            v.deal.stage?.color || "#64748B",
                            0.15
                          )
                        }}
                      />
                    ) : (
                      "–"
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={t(`status.${v.status}`)}
                      style={{
                        background: alpha(
                          STATUS_COLOR[v.status] || "#64748B",
                          0.15
                        ),
                        color: STATUS_COLOR[v.status]
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {canClose && (
                      <>
                        <Button
                          size="small"
                          style={{ color: STATUS_COLOR.won }}
                          onClick={() => close(v, "won")}
                          data-testid={`won-${v.id}`}
                        >
                          {t("markWon")}
                        </Button>
                        <Button
                          size="small"
                          style={{ color: STATUS_COLOR.lost }}
                          onClick={() => setLostFor(v)}
                        >
                          {t("markLost")}
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {!visits.length && (
              <TableRow>
                <TableCell colSpan={8}>
                  <Typography variant="body2" color="textSecondary">
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </MainContainer>
  );
};

export default Visits;
