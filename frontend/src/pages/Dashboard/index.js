import React, { useState, useEffect, useContext } from "react";

import Paper from "@material-ui/core/Paper";
import Container from "@material-ui/core/Container";
import Grid from "@material-ui/core/Grid";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Select from "@material-ui/core/Select";
import TextField from "@material-ui/core/TextField";
import Typography from "@material-ui/core/Typography";

// ICONS
import GroupAddIcon from "@material-ui/icons/GroupAdd";
import HourglassEmptyIcon from "@material-ui/icons/HourglassEmpty";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import TimerIcon from "@material-ui/icons/Timer";

import { makeStyles } from "@material-ui/core/styles";
import { grey, blue } from "@material-ui/core/colors";
import { toast } from "react-toastify";

import TableAttendantsStatus from "../../components/Dashboard/TableAttendantsStatus";

import { isEmpty } from "lodash";
import moment from "moment";
import { i18n } from "../../translate/i18n";
import useAuth from "../../hooks/useAuth.js";

import { SmallPie } from "./SmallPie";
import { TicketCountersChart } from "./TicketCountersChart";
import { getTimezoneOffset } from "../../helpers/getTimezoneOffset.js";

import api from "../../services/api.js";
import { SocketContext } from "../../context/Socket/SocketContext.js";
import { formatTimeInterval } from "../../helpers/formatTimeInterval.js";
import AnimatedNumber from "../../components/AnimatedNumber";

const useStyles = makeStyles(theme => ({
  container: {
    paddingTop: theme.spacing(4),
    paddingBottom: theme.spacing(4)
  },
  fixedHeightPaper: {
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    height: 240,
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  pixkey: {
    fontSize: "9pt"
  },
  paymentimg: {
    maxWidth: "75%",
    marginTop: 10
  },
  paymentpix: {
    maxWidth: "100%",
    maxHeight: 130,
    padding: "5px",
    backgroundColor: "white",
    borderColor: "black",
    borderStyle: "solid",
    borderWidth: "2px"
  },
  supportPaper: {
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    overflowY: "clip",
    height: 300,
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.secondary.contrastText,
    ...theme.scrollbarStyles
  },
  supportBox: {
    backgroundColor: theme.palette.secondary.light,
    borderRadius: "10px",
    textAlign: "center",
    borderColor: theme.palette.secondary.main,
    borderWidth: "3px",
    borderStyle: "solid",
    transition: "max-height 0.5s ease",
    overflow: "clip"
  },
  cardAvatar: {
    fontSize: "55px",
    color: grey[500],
    backgroundColor: "#ffffff",
    width: theme.spacing(7),
    height: theme.spacing(7)
  },
  cardTitle: {
    fontSize: "18px",
    color: blue[700]
  },
  cardSubtitle: {
    color: grey[600],
    fontSize: "14px"
  },
  alignRight: {
    textAlign: "right"
  },
  fullWidth: {
    width: "100%"
  },
  selectContainer: {
    width: "100%",
    textAlign: "left"
  },
  cardSolid: {
    padding: theme.spacing(2),
    display: "flex",
    overflow: "hidden",
    flexDirection: "row",
    height: "100%",
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText
  },
  cardGray: {
    padding: theme.spacing(2),
    display: "flex",
    overflow: "hidden",
    flexDirection: "row",
    height: "100%",
    color: theme.palette.primary.main
  },
  cardData: {
    display: "block",
    width: "100%",
    zIndex: 1
  },
  cardIcon: {
    width: 100,
    color: theme.palette.primary.light,
    position: "sticky",
    opacity: 0.4,
    right: 0
  },
  cardRingGraph: {
    width: 100,
    position: "sticky",
    right: 0
  },
  ticketzProPaper: {
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
    minHeight: 180,
    backgroundColor: theme.palette.ticketzproad.main,
    color: theme.palette.ticketzproad.contrastText,
    [theme.breakpoints.down("sm")]: {
      minHeight: 260
    },
    ...theme.scrollbarStyles
  },
  ticketzRegistryPaper: {
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
    backgroundColor: theme.palette.background.main,
    color: theme.palette.background.contrastText,
    borderColor: theme.palette.primary.main,
    borderWidth: "3px",
    borderStyle: "solid",
    marginBottom: "1em",
    ...theme.scrollbarStyles
  },
  ticketzProBox: {
    textAlign: "center",
    alignContent: "center"
  },
  ticketzProTextBox: {
    textAlign: "left",
    [theme.breakpoints.down("sm")]: {
      textAlign: "center"
    }
  },
  ticketzProTitle: {
    fontWeight: "bold"
  },
  ticketzProScreen: {
    maxHeight: "160px",
    width: "100%",
    objectFit: "contain",
    [theme.breakpoints.down("sm")]: {
      maxHeight: "220px"
    },
    maxWidth: "100%"
  },
  ticketzProFeatures: {
    padding: 0,
    margin: 0,
    listStyleType: "none",
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1),
    justifyContent: "flex-start",
    [theme.breakpoints.down("sm")]: {
      justifyContent: "center"
    }
  },
  ticketzProCommand: {
    fontFamily: "monospace",
    backgroundColor: "#00000080"
  },
  clickpointer: {
    cursor: "pointer"
  },
  // ---- visual novo (14/12/2026) ----
  pageHeader: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: theme.spacing(2),
    marginBottom: theme.spacing(1)
  },
  pageTitle: {
    fontSize: "1.5rem",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    lineHeight: 1.2
  },
  pageSubtitle: {
    color: theme.palette.text.secondary,
    marginTop: 4
  },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1.5),
    alignItems: "center",
    "& .MuiFormControl-root": { minWidth: 180 }
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: theme.palette.text.secondary,
    margin: theme.spacing(1, 0, -1)
  },
  card: {
    position: "relative",
    height: "100%",
    padding: theme.spacing(2.5),
    borderRadius: 16,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.shadows[1],
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(2),
    overflow: "hidden",
    animation: "tzFadeUp 420ms cubic-bezier(0, 0, 0.2, 1) both",
    transition: "transform 180ms cubic-bezier(0.2, 0, 0, 1), box-shadow 180ms",
    "&:hover": { transform: "translateY(-2px)", boxShadow: theme.shadows[4] }
  },
  cardBody: { flex: 1, minWidth: 0 },
  cardLabel: {
    fontSize: 13,
    fontWeight: 500,
    color: theme.palette.text.secondary,
    marginBottom: 6
  },
  cardValue: {
    fontSize: "1.9rem",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    lineHeight: 1.1,
    color: theme.palette.text.primary,
    fontVariantNumeric: "tabular-nums"
  },
  iconChip: {
    width: 46,
    height: 46,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    "& svg": { fontSize: 24 }
  },
  ringWrap: { width: 84, height: 84, flexShrink: 0, position: "relative" },
  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: "4px 12px",
    marginTop: 10,
    fontSize: 12,
    color: theme.palette.text.secondary
  },
  legendDot: {
    display: "inline-block",
    width: 8,
    height: 8,
    borderRadius: "50%",
    marginRight: 6
  },
  chartCard: {
    padding: theme.spacing(2.5),
    borderRadius: 16,
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: theme.shadows[1],
    height: 300,
    display: "flex",
    flexDirection: "column",
    animation: "tzFadeUp 420ms 120ms cubic-bezier(0, 0, 0.2, 1) both"
  }
}));

const TONES = {
  green: ["#16A34A", "rgba(22, 163, 74, 0.12)"],
  amber: ["#D97706", "rgba(217, 119, 6, 0.12)"],
  violet: ["#7C3AED", "rgba(124, 58, 237, 0.12)"],
  sky: ["#0284C7", "rgba(2, 132, 199, 0.12)"]
};

const InfoCard = ({ title, value, icon, tone = "sky", delay = 0 }) => {
  const classes = useStyles();
  const [fg, bg] = TONES[tone] || TONES.sky;

  return (
    <Grid item xs={12} sm={6} md={3}>
      <Paper className={classes.card} style={{ animationDelay: `${delay}ms` }}>
        <div className={classes.iconChip} style={{ color: fg, background: bg }}>
          {icon}
        </div>
        <div className={classes.cardBody}>
          <Typography className={classes.cardLabel} noWrap title={title}>
            {title}
          </Typography>
          <Typography component="div" className={classes.cardValue}>
            <AnimatedNumber value={value} />
          </Typography>
        </div>
      </Paper>
    </Grid>
  );
};

const InfoRingCard = ({ title, value, graph, legend = [], delay = 0 }) => {
  const classes = useStyles();
  return (
    <Grid item xs={12} sm={4}>
      <Paper className={classes.card} style={{ animationDelay: `${delay}ms` }}>
        <div className={classes.cardBody}>
          <Typography className={classes.cardLabel}>{title}</Typography>
          <Typography component="div" className={classes.cardValue}>
            <AnimatedNumber value={value} />
          </Typography>
          {legend.length > 0 && (
            <div className={classes.legend}>
              {legend.slice(0, 4).map(item => (
                <span key={item.name}>
                  <span
                    className={classes.legendDot}
                    style={{ background: item.color }}
                  />
                  {item.name} · {item.value}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className={classes.ringWrap}>{graph}</div>
      </Paper>
    </Grid>
  );
};

const Dashboard = () => {
  const classes = useStyles();
  const [period, setPeriod] = useState(0);
  const [currentUser, setCurrentUser] = useState({});
  const [dateFrom, setDateFrom] = useState(
    moment("1", "D").format("YYYY-MM-DDTHH") + ":00"
  );
  const [dateTo, setDateTo] = useState(
    moment().format("YYYY-MM-DDTHH") + ":59"
  );
  const { getCurrentUserInfo } = useAuth();

  const [usersOnlineTotal, setUsersOnlineTotal] = useState(0);
  const [usersOfflineTotal, setUsersOfflineTotal] = useState(0);
  const [usersStatusChartData, setUsersStatusChartData] = useState([]);
  const [pendingTotal, setPendingTotal] = useState(0);
  const [pendingChartData, setPendingChartData] = useState([]);
  const [openedTotal, setOpenedTotal] = useState(0);
  const [openedChartData, setOpenedChartData] = useState([]);

  const [ticketsData, setTicketsData] = useState({});
  const [usersData, setUsersData] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const socketManager = useContext(SocketContext);
  const companyId = localStorage.getItem("companyId");

  useEffect(() => {
    const socket = socketManager.GetSocket(companyId);

    socket.on("userOnlineChange", updateStatus);
    socket.on("counter", updateStatus);

    return () => {
      socket.disconnect();
    };
  }, [socketManager, companyId]);

  useEffect(() => {
    getCurrentUserInfo().then(user => {
      if (user?.profile !== "admin") {
        window.location.href = "/tickets";
      }
      setCurrentUser(user);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchData();
  }, [period]);

  async function handleChangePeriod(value) {
    setPeriod(value);
  }

  async function updateStatus() {
    api
      .get("/dashboard/status")
      .then(result => {
        const { data } = result;

        if (!data) return;

        let usersOnlineTotal = 0;
        let usersOfflineTotal = 0;
        data.usersStatusSummary.forEach(item => {
          if (item.online) {
            usersOnlineTotal++;
          } else {
            usersOfflineTotal++;
          }
        });

        setUsersStatusChartData([
          {
            name: "Online",
            value: usersOnlineTotal,
            color: "#22C55E"
          },
          {
            name: "Offline",
            value: usersOfflineTotal,
            color: "#CBD5E1"
          }
        ]);

        setUsersOnlineTotal(usersOnlineTotal);
        setUsersOfflineTotal(usersOfflineTotal);

        let pendingTotal = 0;
        let openedTotal = 0;
        const pendingChartData = [];
        const openedChartData = [];
        data.ticketsStatusSummary.forEach(item => {
          if (item.status === "pending") {
            pendingTotal += Number(item.count);
            pendingChartData.push({
              name: item.queue?.name || i18n.t("common.noqueue"),
              value: Number(item.count),
              color: item.queue?.color || "#888"
            });
            return;
          }
          if (item.status === "open") {
            openedTotal += Number(item.count);
            openedChartData.push({
              name: item.queue?.name || i18n.t("common.noqueue"),
              value: Number(item.count),
              color: item.queue?.color || "#888"
            });
          }
        });
        setPendingTotal(pendingTotal);
        setPendingChartData(pendingChartData);
        setOpenedTotal(openedTotal);
        setOpenedChartData(openedChartData);
      })
      .catch(() => {});
  }

  async function fetchData() {
    let params = { tz: getTimezoneOffset() };

    const days = Number(period);

    if (days) {
      params = {
        date_from: moment().subtract(days, "days").format("YYYY-MM-DD"),
        date_to: moment().format("YYYY-MM-DD")
      };
    }

    if (!days && !isEmpty(dateFrom) && moment(dateFrom).isValid()) {
      params = {
        ...params,
        date_from: moment(dateFrom).format("YYYY-MM-DD"),
        hour_from: moment(dateFrom).format("HH:mm:ss")
      };
    }

    if (!days && !isEmpty(dateTo) && moment(dateTo).isValid()) {
      params = {
        ...params,
        date_to: moment(dateTo).format("YYYY-MM-DD"),
        hour_to: moment(dateTo).format("HH:mm:ss")
      };
    }

    if (Object.keys(params).length === 0) {
      toast.error(i18n.t("dashboard.filter.invalid"));
      return;
    }

    api
      .get("/dashboard/tickets", { params })
      .then(result => {
        if (result?.data) {
          setTicketsData(result.data);
        }
      })
      .catch(() => {});

    setLoadingUsers(true);
    api
      .get("/dashboard/users", { params })
      .then(result => {
        if (result?.data) {
          setUsersData(result.data);
          setLoadingUsers(false);
        }
      })
      .catch(() => {});
  }

  useEffect(() => {
    updateStatus();
  }, []);

  function renderFilters() {
    return (
      <>
        <div>
          <FormControl
            className={classes.selectContainer}
            variant="outlined"
            size="small"
          >
            <InputLabel id="period-selector-label">
              {i18n.t("dashboard.filter.period")}
            </InputLabel>
            <Select
              labelId="period-selector-label"
              id="period-selector"
              label={i18n.t("dashboard.filter.period")}
              value={period}
              onChange={e => handleChangePeriod(e.target.value)}
            >
              <MenuItem value={0}>{i18n.t("dashboard.filter.custom")}</MenuItem>
              <MenuItem value={3}>
                {i18n.t("dashboard.filter.last3days")}
              </MenuItem>
              <MenuItem value={7}>
                {i18n.t("dashboard.filter.last7days")}
              </MenuItem>
              <MenuItem value={15}>
                {i18n.t("dashboard.filter.last14days")}
              </MenuItem>
              <MenuItem value={30}>
                {i18n.t("dashboard.filter.last30days")}
              </MenuItem>
              <MenuItem value={90}>
                {i18n.t("dashboard.filter.last90days")}
              </MenuItem>
            </Select>
          </FormControl>
        </div>
        {!period && (
          <>
            <div>
              <TextField
                label={i18n.t("dashboard.date.start")}
                type="datetime-local"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                onBlur={fetchData}
                className={classes.fullWidth}
                variant="outlined"
                size="small"
                InputLabelProps={{
                  shrink: true
                }}
              />
            </div>
            <div>
              <TextField
                label={i18n.t("dashboard.date.end")}
                type="datetime-local"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                onBlur={fetchData}
                className={classes.fullWidth}
                variant="outlined"
                size="small"
                InputLabelProps={{
                  shrink: true
                }}
              />
            </div>
          </>
        )}
      </>
    );
  }

  if (currentUser?.profile !== "admin") {
    return <div></div>;
  }

  return (
    <div>
      <Container maxWidth="lg" className={classes.container}>
        <div className={classes.pageHeader}>
          <div>
            <Typography component="h1" className={classes.pageTitle}>
              {i18n.t("mainDrawer.listItems.dashboard")}
            </Typography>
            <Typography variant="body2" className={classes.pageSubtitle}>
              {i18n.t("dashboard.subtitle")}
            </Typography>
          </div>
          <div className={classes.filters}>{renderFilters()}</div>
        </div>
        <Grid container spacing={3} justifyContent="flex-start">
          <Grid item xs={12}>
            <Typography className={classes.sectionLabel}>
              {i18n.t("dashboard.now")}
            </Typography>
          </Grid>
          {/* USUARIOS ONLINE */}
          <InfoRingCard
            title={i18n.t("dashboard.usersOnline")}
            value={`${usersOnlineTotal}/${usersOnlineTotal + usersOfflineTotal}`}
            graph={<SmallPie chartData={usersStatusChartData} />}
            legend={usersStatusChartData}
          />

          {/* ATENDIMENTOS PENDENTES */}
          <InfoRingCard
            title={i18n.t("dashboard.ticketsWaiting")}
            value={pendingTotal}
            graph={<SmallPie chartData={pendingChartData} />}
            legend={pendingChartData}
            delay={60}
          />

          {/* ATENDIMENTOS ACONTECENDO */}
          <InfoRingCard
            title={i18n.t("dashboard.ticketsOpen")}
            value={openedTotal}
            graph={<SmallPie chartData={openedChartData} />}
            legend={openedChartData}
            delay={120}
          />

          <Grid item xs={12}>
            <Typography className={classes.sectionLabel}>
              {i18n.t("dashboard.inPeriod")}
            </Typography>
          </Grid>

          {/* ATENDIMENTOS REALIZADOS */}
          <InfoCard
            title={i18n.t("dashboard.ticketsDone")}
            value={ticketsData.ticketStatistics?.totalClosed || 0}
            icon={<CheckCircleIcon />}
            tone="green"
            delay={160}
          />

          {/* NOVOS CONTATOS */}
          <InfoCard
            title={i18n.t("dashboard.newContacts")}
            value={ticketsData.ticketStatistics?.newContacts || 0}
            icon={<GroupAddIcon />}
            tone="sky"
            delay={200}
          />

          {/* T.M. DE ATENDIMENTO */}
          <InfoCard
            title={i18n.t("dashboard.avgServiceTime")}
            value={formatTimeInterval(
              ticketsData.ticketStatistics?.avgServiceTime
            )}
            icon={<TimerIcon />}
            tone="violet"
            delay={240}
          />

          {/* T.M. DE ESPERA */}
          <InfoCard
            title={i18n.t("dashboard.avgWaitTime")}
            value={formatTimeInterval(
              ticketsData.ticketStatistics?.avgWaitTime
            )}
            icon={<HourglassEmptyIcon />}
            tone="amber"
            delay={280}
          />

          {/* DASHBOARD ATENDIMENTOS NO PERÍODO */}
          <Grid item xs={12}>
            <Paper className={classes.chartCard}>
              <TicketCountersChart
                ticketCounters={ticketsData.ticketCounters}
              />
            </Paper>
          </Grid>

          {/* USER REPORT */}
          <Grid item xs={12}>
            {usersData.userReport?.length ? (
              <TableAttendantsStatus
                attendants={usersData.userReport}
                loading={loadingUsers}
              />
            ) : null}
          </Grid>
        </Grid>
      </Container>
    </div>
  );
};

export default Dashboard;
