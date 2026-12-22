import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { makeStyles, alpha, useTheme } from "@material-ui/core/styles";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import GetAppIcon from "@material-ui/icons/GetApp";
import InfoOutlinedIcon from "@material-ui/icons/InfoOutlined";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis
} from "recharts";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import AnimatedNumber from "../../components/AnimatedNumber";
import RecipientsDialog from "../../components/DeliveryReports/RecipientsDialog";
import {
  STATUS_COLORS,
  fmtDateTime,
  fmtDuration,
  fmtNum,
  fmtPct
} from "../../components/DeliveryReports/common";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";

const t = (k, o) =>
  i18n.t(`deliveryReports.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });
const SOURCES = ["campaign", "content", "flow"];
const STATUS_ORDER = ["read", "delivered", "sent", "failed"];
const brtToday = () =>
  new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
const daysAgo = n =>
  new Date(Date.now() - 3 * 3600 * 1000 - n * 86400000)
    .toISOString()
    .slice(0, 10);

const useStyles = makeStyles(theme => ({
  paper: {
    flex: 1,
    padding: theme.spacing(2),
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1),
    alignItems: "center",
    marginBottom: theme.spacing(1.5)
  },
  kpis: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(165px, 1fr))",
    gap: theme.spacing(1.5),
    marginBottom: theme.spacing(2)
  },
  kpi: {
    padding: theme.spacing(1.75, 2),
    borderRadius: 14,
    border: `1px solid ${theme.palette.divider}`,
    background: theme.palette.background.paper,
    position: "relative",
    overflow: "hidden",
    animation: "tzFadeUp 380ms cubic-bezier(0, 0, 0.2, 1) both",
    "&::before": {
      content: '""',
      position: "absolute",
      left: 0,
      top: 0,
      bottom: 0,
      width: 4,
      background: "var(--kpi-color)"
    }
  },
  kpiLabel: {
    fontSize: 12.5,
    color: theme.palette.text.secondary,
    fontWeight: 500
  },
  kpiValue: {
    fontSize: "1.6rem",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    fontVariantNumeric: "tabular-nums"
  },
  kpiSub: { fontSize: 12, color: theme.palette.text.secondary },
  section: {
    padding: theme.spacing(2),
    borderRadius: 14,
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(2)
  },
  sectionTitle: { fontWeight: 650, marginBottom: theme.spacing(1) },
  hint: {
    display: "flex",
    gap: 8,
    alignItems: "flex-start",
    padding: theme.spacing(1.25, 1.5),
    borderRadius: 10,
    background: alpha(theme.palette.info.main, 0.08),
    color: theme.palette.text.secondary,
    fontSize: 13,
    marginBottom: theme.spacing(2),
    "& svg": { fontSize: 18, color: theme.palette.info.main, marginTop: 1 }
  },
  bar: {
    display: "flex",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    background: theme.palette.action.hover,
    minWidth: 120
  },
  clickable: { cursor: "pointer" },
  heat: {
    display: "grid",
    gridTemplateColumns: "48px repeat(24, minmax(22px, 1fr))",
    gap: 3,
    fontSize: 11,
    overflowX: "auto"
  },
  heatCell: {
    height: 26,
    borderRadius: 5,
    transition: "transform 120ms",
    "&:hover": { transform: "scale(1.15)" }
  },
  heatLabel: {
    color: theme.palette.text.secondary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  twoCols: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: theme.spacing(2),
    [theme.breakpoints.down("sm")]: { gridTemplateColumns: "1fr" }
  }
}));

const StatusBar = ({ c }) => {
  const classes = useStyles();
  const total = STATUS_ORDER.reduce((a, s) => a + (c[s] || 0), 0);
  if (!total) return <div className={classes.bar} />;
  return (
    <Tooltip
      title={STATUS_ORDER.map(s => `${t(`status.${s}`)}: ${c[s] || 0}`).join(
        " · "
      )}
    >
      <div className={classes.bar}>
        {STATUS_ORDER.map(s =>
          c[s] ? (
            <span
              key={s}
              style={{
                width: `${(c[s] / total) * 100}%`,
                background: STATUS_COLORS[s],
                transition: "width 400ms"
              }}
            />
          ) : null
        )}
      </div>
    </Tooltip>
  );
};

const Kpi = ({ label, value, sub, color, delay = 0, testid }) => {
  const classes = useStyles();
  return (
    <div
      className={classes.kpi}
      style={{ "--kpi-color": color, animationDelay: `${delay}ms` }}
      data-testid={testid}
    >
      <Typography className={classes.kpiLabel}>{label}</Typography>
      <Typography component="div" className={classes.kpiValue}>
        <AnimatedNumber value={value} />
      </Typography>
      {sub && <Typography className={classes.kpiSub}>{sub}</Typography>}
    </div>
  );
};

const RatesCells = ({ c }) => (
  <>
    <TableCell align="right">{fmtNum(c.attempted)}</TableCell>
    <TableCell align="right">{fmtNum(c.read)}</TableCell>
    <TableCell align="right">{fmtNum(c.delivered)}</TableCell>
    <TableCell align="right">{fmtNum(c.sent)}</TableCell>
    <TableCell align="right">{fmtNum(c.failed)}</TableCell>
    <TableCell align="right">{fmtPct(c.deliveredRate)}</TableCell>
    <TableCell align="right">{fmtPct(c.readRate)}</TableCell>
    <TableCell align="right">{fmtPct(c.failedRate)}</TableCell>
  </>
);

const RatesHead = () => (
  <>
    <TableCell align="right">{t("columns.attempted")}</TableCell>
    <TableCell align="right">{t("status.read")}</TableCell>
    <TableCell align="right">{t("status.delivered")}</TableCell>
    <TableCell align="right">{t("status.sent")}</TableCell>
    <TableCell align="right">{t("status.failed")}</TableCell>
    <TableCell align="right">{t("columns.deliveredRate")}</TableCell>
    <TableCell align="right">{t("columns.readRate")}</TableCell>
    <TableCell align="right">{t("columns.failedRate")}</TableCell>
  </>
);

/**
 * Relatórios de entrega (15/12/2026): lidas, só entregues, falhas e mais, de
 * campanhas, conteúdos e fluxos. Só administradores.
 */
const DeliveryReports = () => {
  const classes = useStyles();
  const theme = useTheme();
  const { user } = useContext(AuthContext);
  const isAdmin = can(user, "reports.view");
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(brtToday());
  const [sources, setSources] = useState(SOURCES);
  const [whatsappId, setWhatsappId] = useState("");
  const [template, setTemplate] = useState("");
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [connections, setConnections] = useState([]);
  const [detail, setDetail] = useState(null);

  const params = useMemo(
    () => ({
      from,
      to,
      sources: sources.join(","),
      whatsappId: whatsappId || undefined,
      template: template || undefined
    }),
    [from, to, sources, whatsappId, template]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: d } = await api.get("/delivery-reports", { params });
      setData(d);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  }, [params]);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  useEffect(() => {
    api
      .get("/whatsapp", { params: { session: 0 } })
      .then(({ data: d }) => setConnections(Array.isArray(d) ? d : []))
      .catch(() => setConnections([]));
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data: blob } = await api.get("/delivery-reports/export", {
        params,
        responseType: "blob"
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `relatorio-entregas-${from}-a-${to}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toastError(err);
    }
    setExporting(false);
  };

  const toggleSource = s =>
    setSources(prev =>
      prev.includes(s)
        ? prev.length > 1
          ? prev.filter(x => x !== s)
          : prev
        : [...prev, s]
    );

  if (!isAdmin) {
    return (
      <MainContainer>
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ padding: 16 }}
        >
          {t("adminOnly")}
        </Typography>
      </MainContainer>
    );
  }

  const s = data?.summary;
  const reached = s ? s.sent + s.delivered + s.read : 0;
  const WD = t("weekdays", { returnObjects: true });

  const renderOverview = () => (
    <>
      <div className={classes.kpis}>
        <Kpi
          label={t("kpi.attempted")}
          value={s.attempted}
          sub={t("kpi.attemptedSub")}
          color={theme.palette.primary.main}
          testid="kpi-attempted"
        />
        <Kpi
          label={t("status.read")}
          value={s.read}
          sub={`${fmtPct(s.readRate)} · ${t("kpi.readOfDelivered", { v: fmtPct(s.readOfDelivered) })}`}
          color={STATUS_COLORS.read}
          delay={40}
          testid="kpi-read"
        />
        <Kpi
          label={t("status.delivered")}
          value={s.delivered}
          sub={t("kpi.deliveredSub", { v: fmtPct(s.deliveredRate) })}
          color={STATUS_COLORS.delivered}
          delay={80}
          testid="kpi-delivered"
        />
        <Kpi
          label={t("status.sent")}
          value={s.sent}
          sub={
            s.untracked
              ? t("kpi.untracked", { n: fmtNum(s.untracked) })
              : t("kpi.sentSub")
          }
          color={STATUS_COLORS.sent}
          delay={120}
          testid="kpi-sent"
        />
        <Kpi
          label={t("status.failed")}
          value={s.failed}
          sub={fmtPct(s.failedRate)}
          color={STATUS_COLORS.failed}
          delay={160}
          testid="kpi-failed"
        />
        <Kpi
          label={t("status.pending")}
          value={s.pending}
          color={STATUS_COLORS.pending}
          delay={200}
        />
        <Kpi
          label={t("status.skipped")}
          value={s.skipped}
          sub={t("kpi.skippedSub")}
          color={STATUS_COLORS.skipped}
          delay={240}
        />
      </div>
      <div className={classes.twoCols}>
        <Paper className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("timing")}
          </Typography>
          <Box style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <div>
              <Typography className={classes.kpiLabel}>
                {t("avgToDeliver")}
              </Typography>
              <Typography variant="h6">
                {fmtDuration(s.avgSecondsToDeliver)}
              </Typography>
            </div>
            <div>
              <Typography className={classes.kpiLabel}>
                {t("avgToRead")}
              </Typography>
              <Typography variant="h6">
                {fmtDuration(s.avgSecondsToRead)}
              </Typography>
            </div>
            <div>
              <Typography className={classes.kpiLabel}>
                {t("replyRate")}
              </Typography>
              <Typography variant="h6">{fmtPct(s.replyRate)}</Typography>
            </div>
          </Box>
        </Paper>
        <Paper className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("bySource")}
          </Typography>
          {data.bySource
            .filter(b => b.total)
            .map(b => (
              <Box
                key={b.source}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  margin: "6px 0"
                }}
              >
                <Typography style={{ width: 90 }} variant="body2">
                  {t(`sourcePlural.${b.source}`)}
                </Typography>
                <Box flex={1}>
                  <StatusBar c={b} />
                </Box>
                <Typography
                  variant="caption"
                  color="textSecondary"
                  style={{ width: 150, textAlign: "right" }}
                >
                  {fmtNum(b.attempted)} · {t("readShort")} {fmtPct(b.readRate)}
                </Typography>
              </Box>
            ))}
        </Paper>
      </div>
      <Paper className={classes.section} style={{ height: 320 }}>
        <Typography className={classes.sectionTitle}>{t("daily")}</Typography>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart
            data={data.daily.map(d => ({
              ...d,
              label: d.day.slice(8, 10) + "/" + d.day.slice(5, 7)
            }))}
          >
            <CartesianGrid vertical={false} stroke={theme.palette.divider} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              stroke={theme.palette.text.secondary}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              stroke={theme.palette.text.secondary}
            />
            <ChartTooltip />
            <Legend />
            {STATUS_ORDER.map(st => (
              <Bar
                key={st}
                dataKey={st}
                stackId="a"
                name={t(`status.${st}`)}
                fill={STATUS_COLORS[st]}
                radius={st === "failed" ? [4, 4, 0, 0] : 0}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Paper>
    </>
  );

  const renderItems = () => (
    <Paper className={classes.section}>
      <Typography
        variant="body2"
        color="textSecondary"
        style={{ marginBottom: 8 }}
      >
        {t("itemsHint")}
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t("columns.item")}</TableCell>
            <TableCell>{t("columns.lastAt")}</TableCell>
            <TableCell>{t("columns.distribution")}</TableCell>
            <RatesHead />
            <TableCell align="right">{t("status.pending")}</TableCell>
            <TableCell align="right">{t("columns.replied")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.items.map(i => (
            <TableRow
              key={i.key}
              hover
              className={classes.clickable}
              onClick={() => setDetail(i)}
              data-testid={`item-${i.key}`}
            >
              <TableCell>
                <Typography variant="body2" style={{ fontWeight: 500 }}>
                  {i.name}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {t(`source.${i.source}`)} · {i.whatsapp} · {i.template}
                </Typography>
              </TableCell>
              <TableCell>{fmtDateTime(i.lastAt)}</TableCell>
              <TableCell>
                <StatusBar c={i} />
              </TableCell>
              <RatesCells c={i} />
              <TableCell align="right">{fmtNum(i.pending)}</TableCell>
              <TableCell align="right">{fmtNum(i.replied)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );

  const renderFailures = () => (
    <>
      <Paper className={classes.section}>
        <Typography className={classes.sectionTitle}>{t("reasons")}</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("columns.reason")}</TableCell>
              <TableCell>{t("columns.whatToDo")}</TableCell>
              <TableCell align="right">{t("columns.count")}</TableCell>
              <TableCell style={{ width: 180 }}>{t("columns.share")}</TableCell>
              <TableCell>{t("columns.items")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.reasons.map(r => (
              <TableRow key={r.label}>
                <TableCell>
                  <Tooltip title={r.example || ""}>
                    <span style={{ fontWeight: 500 }}>{r.label}</span>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Typography variant="caption">{r.hint || "–"}</Typography>
                </TableCell>
                <TableCell align="right">{fmtNum(r.count)}</TableCell>
                <TableCell>
                  <Box
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <LinearProgress
                      variant="determinate"
                      value={r.share || 0}
                      style={{ flex: 1 }}
                      color="secondary"
                    />
                    <Typography variant="caption">{fmtPct(r.share)}</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="caption">
                    {r.items.join(", ")}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
            {!data.reasons.length && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography variant="body2" color="textSecondary">
                    {t("noFailures")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
      <div className={classes.twoCols}>
        <Paper className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("failingNumbers")}
          </Typography>
          <Typography
            variant="caption"
            color="textSecondary"
            display="block"
            style={{ marginBottom: 6 }}
          >
            {t("failingNumbersHint")}
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("columns.contact")}</TableCell>
                <TableCell align="right">{t("status.failed")}</TableCell>
                <TableCell align="right">{t("columns.deliveredOk")}</TableCell>
                <TableCell>{t("columns.lastReason")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.failingNumbers.slice(0, 100).map(n => (
                <TableRow key={n.number}>
                  <TableCell>
                    {n.name || "–"}
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                    >
                      {n.number}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{n.failures}</TableCell>
                  <TableCell align="right">{n.delivered}</TableCell>
                  <TableCell>
                    <Typography variant="caption">{n.lastReason}</Typography>
                  </TableCell>
                </TableRow>
              ))}
              {!data.failingNumbers.length && (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography variant="body2" color="textSecondary">
                      {t("noFailingNumbers")}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
        <Paper className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("skippedReasons")}
          </Typography>
          {data.skippedReasons.map(r => (
            <Box
              key={r.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "6px 0",
                borderBottom: `1px solid ${theme.palette.divider}`
              }}
            >
              <Typography variant="body2">{r.label}</Typography>
              <Typography variant="body2" style={{ fontWeight: 600 }}>
                {fmtNum(r.count)}
              </Typography>
            </Box>
          ))}
          {!data.skippedReasons.length && (
            <Typography variant="body2" color="textSecondary">
              {t("noSkipped")}
            </Typography>
          )}
        </Paper>
      </div>
    </>
  );

  const renderCompare = () => (
    <>
      {[
        [
          "byConnection",
          data.byConnection,
          r => r.name,
          r => (r.channel === "official" ? t("official") : t("qrcode"))
        ],
        [
          "byTemplate",
          data.byTemplate,
          r => r.template,
          r => (r.channel === "official" ? t("official") : t("qrcode"))
        ]
      ].map(([key, list, name, sub]) => (
        <Paper key={key} className={classes.section}>
          <Typography className={classes.sectionTitle}>{t(key)}</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t(`columns.${key}`)}</TableCell>
                <TableCell>{t("columns.distribution")}</TableCell>
                <RatesHead />
                <TableCell align="right">{t("columns.avgToRead")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map(r => (
                <TableRow key={`${name(r)}-${r.channel}`}>
                  <TableCell>
                    {name(r)}
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                    >
                      {sub(r)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusBar c={r} />
                  </TableCell>
                  <RatesCells c={r} />
                  <TableCell align="right">
                    {fmtDuration(r.avgSecondsToRead)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ))}
    </>
  );

  const renderTiming = () => {
    const max = Math.max(1, ...data.heat.map(h => h.attempted));
    return (
      <>
        <Paper className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("heatTitle")}
          </Typography>
          <Typography
            variant="caption"
            color="textSecondary"
            display="block"
            style={{ marginBottom: 10 }}
          >
            {t("heatHint")}
          </Typography>
          <div className={classes.heat} data-testid="heatmap">
            <span />
            {Array.from({ length: 24 }, (_, h) => (
              <span key={`h${h}`} className={classes.heatLabel}>
                {h}
              </span>
            ))}
            {[1, 2, 3, 4, 5, 6, 0].map(wd => (
              <React.Fragment key={wd}>
                <span
                  className={classes.heatLabel}
                  style={{ justifyContent: "flex-start" }}
                >
                  {Array.isArray(WD) ? WD[wd] : wd}
                </span>
                {Array.from({ length: 24 }, (_, h) => {
                  const c = data.heat.find(x => x.wd === wd && x.h === h);
                  const strength = c.attempted
                    ? 0.15 + 0.85 * ((c.readRate || 0) / 100)
                    : 0;
                  return (
                    <Tooltip
                      key={`${wd}-${h}`}
                      title={
                        c.attempted
                          ? t("heatCell", {
                              attempted: c.attempted,
                              read: c.read,
                              rate: fmtPct(c.readRate)
                            })
                          : t("heatEmpty")
                      }
                    >
                      <span
                        className={classes.heatCell}
                        style={{
                          background: c.attempted
                            ? alpha(STATUS_COLORS.read, strength)
                            : theme.palette.action.hover,
                          outline: c.attempted
                            ? `1px solid ${alpha(STATUS_COLORS.read, 0.15 + 0.4 * (c.attempted / max))}`
                            : "none"
                        }}
                      />
                    </Tooltip>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </Paper>
        <Paper className={classes.section}>
          <Typography className={classes.sectionTitle}>
            {t("timeToRead")}
          </Typography>
          {data.timeToRead.map(b => (
            <Box
              key={b.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                margin: "8px 0"
              }}
            >
              <Typography variant="body2" style={{ width: 120 }}>
                {b.label}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={b.share || 0}
                style={{ flex: 1, height: 10, borderRadius: 5 }}
              />
              <Typography
                variant="body2"
                style={{ width: 110, textAlign: "right" }}
              >
                {fmtNum(b.count)} · {fmtPct(b.share)}
              </Typography>
            </Box>
          ))}
        </Paper>
      </>
    );
  };

  const renderEngagement = () => (
    <>
      <div className={classes.kpis}>
        <Kpi
          label={t("kpi.reached")}
          value={reached}
          color={theme.palette.primary.main}
        />
        <Kpi
          label={t("columns.replied")}
          value={s.replied}
          sub={fmtPct(s.replyRate)}
          color="#7C3AED"
          delay={40}
        />
        <Kpi
          label={t("columns.clicked")}
          value={s.clicked}
          sub={fmtPct(s.clickRate)}
          color="#DB2777"
          delay={80}
        />
      </div>
      <div className={classes.hint}>
        <InfoOutlinedIcon />
        <span>{t("engagementHint", { h: data.replyWindowHours })}</span>
      </div>
      <Paper className={classes.section}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("columns.item")}</TableCell>
              <TableCell align="right">{t("kpi.reached")}</TableCell>
              <TableCell align="right">{t("status.read")}</TableCell>
              <TableCell align="right">{t("columns.replied")}</TableCell>
              <TableCell align="right">{t("columns.replyRate")}</TableCell>
              <TableCell align="right">{t("columns.clicked")}</TableCell>
              <TableCell align="right">{t("columns.clickRate")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.engagement.map(e => (
              <TableRow key={e.key}>
                <TableCell>
                  {e.name}
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {t(`source.${e.source}`)}
                  </Typography>
                </TableCell>
                <TableCell align="right">{fmtNum(e.reached)}</TableCell>
                <TableCell align="right">{fmtNum(e.read)}</TableCell>
                <TableCell align="right">{fmtNum(e.replied)}</TableCell>
                <TableCell align="right">{fmtPct(e.replyRate)}</TableCell>
                <TableCell align="right">{fmtNum(e.clicked)}</TableCell>
                <TableCell align="right">{fmtPct(e.clickRate)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </>
  );

  const content = () => {
    if (!data) return null;
    if (!s.total) {
      return (
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ padding: 24, textAlign: "center" }}
        >
          {t("emptyPeriod")}
        </Typography>
      );
    }
    switch (tab) {
      case "items":
        return renderItems();
      case "failures":
        return renderFailures();
      case "compare":
        return renderCompare();
      case "timing":
        return renderTiming();
      case "engagement":
        return renderEngagement();
      default:
        return renderOverview();
    }
  };

  return (
    <MainContainer>
      <RecipientsDialog
        item={detail}
        params={params}
        onClose={() => setDetail(null)}
      />
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="outlined"
            color="primary"
            startIcon={
              exporting ? <CircularProgress size={16} /> : <GetAppIcon />
            }
            disabled={exporting || !data}
            onClick={handleExport}
            data-testid="export"
          >
            {t("export")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Paper className={classes.paper} variant="outlined">
        <div className={classes.filters}>
          <TextField
            type="date"
            size="small"
            variant="outlined"
            label={t("from")}
            value={from}
            onChange={e => setFrom(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            type="date"
            size="small"
            variant="outlined"
            label={t("to")}
            value={to}
            onChange={e => setTo(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          {[7, 30, 90].map(n => (
            <Chip
              key={n}
              size="small"
              clickable
              label={t("lastDays", { n })}
              onClick={() => {
                setFrom(daysAgo(n - 1));
                setTo(brtToday());
              }}
            />
          ))}
          <Box style={{ width: 8 }} />
          {SOURCES.map(src => (
            <Chip
              key={src}
              size="small"
              clickable
              color={sources.includes(src) ? "primary" : "default"}
              variant={sources.includes(src) ? "default" : "outlined"}
              label={t(`sourcePlural.${src}`)}
              onClick={() => toggleSource(src)}
              data-testid={`source-${src}`}
            />
          ))}
          <FormControl
            size="small"
            variant="outlined"
            style={{ minWidth: 170 }}
          >
            <InputLabel>{t("connection")}</InputLabel>
            <Select
              label={t("connection")}
              value={whatsappId}
              onChange={e => setWhatsappId(e.target.value)}
            >
              <MenuItem value="">{t("allConnections")}</MenuItem>
              {connections.map(c => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl
            size="small"
            variant="outlined"
            style={{ minWidth: 170 }}
          >
            <InputLabel>{t("template")}</InputLabel>
            <Select
              label={t("template")}
              value={template}
              onChange={e => setTemplate(e.target.value)}
            >
              <MenuItem value="">{t("allTemplates")}</MenuItem>
              {(data?.templates || []).map(tp => (
                <MenuItem key={tp} value={tp}>
                  {tp}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {loading && <CircularProgress size={20} />}
        </div>
        <div className={classes.hint}>
          <InfoOutlinedIcon />
          <span>{t("definitions")}</span>
        </div>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
          style={{ marginBottom: 12 }}
        >
          {[
            "overview",
            "items",
            "failures",
            "compare",
            "timing",
            "engagement"
          ].map(k => (
            <Tab
              key={k}
              value={k}
              label={t(`tabs.${k}`)}
              data-testid={`tab-${k}`}
            />
          ))}
        </Tabs>
        {content()}
      </Paper>
    </MainContainer>
  );
};

export default DeliveryReports;
