import React, { useCallback, useContext, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import SearchIcon from "@material-ui/icons/Search";
import ChatOutlinedIcon from "@material-ui/icons/ChatOutlined";
import { toast } from "react-toastify";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can, seesTeam } from "../../helpers/access";

const t = (k, o) =>
  i18n.t(`wallet.${k}`, { ...o, interpolation: { escapeValue: false } });
const fmtDate = d =>
  d
    ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })
    : "–";
const ago = d => {
  if (!d) return "–";
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  if (days <= 0) return t("today");
  if (days === 1) return t("yesterday");
  return t("daysAgo", { n: days });
};
const phone = n => {
  const d = String(n || "").replace(/\D/g, "");
  const l = d.startsWith("55") && d.length >= 12 ? d.slice(2) : d;
  return l.length === 11
    ? `(${l.slice(0, 2)}) ${l.slice(2, 7)}-${l.slice(7)}`
    : l.length === 10
      ? `(${l.slice(0, 2)}) ${l.slice(2, 6)}-${l.slice(6)}`
      : d;
};

const useStyles = makeStyles(theme => ({
  paper: {
    flex: 1,
    padding: theme.spacing(2),
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
    gap: theme.spacing(1.25),
    marginBottom: theme.spacing(2)
  },
  card: {
    padding: theme.spacing(1.25, 1.5),
    borderRadius: 12,
    border: `1px solid ${theme.palette.divider}`,
    cursor: "pointer",
    transition: "border-color 150ms, background 150ms",
    "&:hover": { borderColor: theme.palette.primary.main }
  },
  cardActive: {
    borderColor: theme.palette.primary.main,
    background: alpha(theme.palette.primary.main, 0.06)
  },
  cardName: { fontWeight: 600, fontSize: 14 },
  cardNums: { fontSize: 12.5, color: theme.palette.text.secondary },
  bar: {
    display: "flex",
    gap: theme.spacing(1),
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: theme.spacing(1.5)
  },
  transfer: {
    display: "flex",
    gap: theme.spacing(1),
    alignItems: "center",
    padding: theme.spacing(1, 1.5),
    borderRadius: 10,
    background: alpha(theme.palette.primary.main, 0.08),
    marginBottom: theme.spacing(1.5)
  },
  chips: { display: "flex", gap: 4, flexWrap: "wrap" }
}));

/**
 * Carteira de clientes (16/12/2026). Vendedor vê a própria carteira; gerente
 * e recepção veem todas (só gerente transfere).
 */
const Wallet = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const [data, setData] = useState({
    contacts: [],
    hasMore: false,
    canSeeAll: false,
    canTransfer: false
  });
  const [summary, setSummary] = useState(null);
  const [owner, setOwner] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState([]);
  const [target, setTarget] = useState("");
  const [users, setUsers] = useState([]);
  const canSeeAll = seesTeam(user) || !!user?.isReception;

  const load = useCallback(
    async (p = 1) => {
      setLoading(true);
      try {
        const { data: d } = await api.get("/wallet", {
          params: {
            userId: owner || undefined,
            search: search || undefined,
            page: p
          }
        });
        setData(prev =>
          p > 1 ? { ...d, contacts: [...prev.contacts, ...d.contacts] } : d
        );
        setPage(p);
      } catch (err) {
        toastError(err);
      }
      setLoading(false);
    },
    [owner, search]
  );

  const loadSummary = useCallback(async () => {
    if (!canSeeAll) return;
    try {
      const { data: s } = await api.get("/wallet/summary");
      setSummary(s);
    } catch (err) {
      toastError(err);
    }
  }, [canSeeAll]);

  useEffect(() => {
    const tm = setTimeout(() => load(1), search ? 350 : 0);
    setSelected([]);
    return () => clearTimeout(tm);
  }, [load, search]);

  useEffect(() => {
    loadSummary();
    if (can(user, "team.reassign")) {
      api
        .get("/users/list")
        .then(({ data: u }) => setUsers(Array.isArray(u) ? u : []))
        .catch(() => setUsers([]));
    }
  }, [loadSummary, user]);

  const toggle = id =>
    setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));

  const doTransfer = async () => {
    try {
      const { data: r } = await api.post("/wallet/transfer", {
        contactIds: selected,
        toUserId: target === "none" ? null : target
      });
      toast.success(t("transferred", { n: r.moved }));
      setSelected([]);
      setTarget("");
      load(1);
      loadSummary();
    } catch (err) {
      toastError(err);
    }
  };

  const rows = data.contacts || [];

  return (
    <MainContainer>
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <TextField
            size="small"
            variant="outlined"
            placeholder={t("search")}
            value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              )
            }}
          />
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Paper className={classes.paper} variant="outlined">
        {canSeeAll && summary && (
          <div className={classes.cards} data-testid="wallet-summary">
            {summary.sellers.map(s => (
              <div
                key={s.id}
                className={`${classes.card} ${Number(owner) === s.id ? classes.cardActive : ""}`}
                onClick={() => setOwner(Number(owner) === s.id ? "" : s.id)}
              >
                <Typography className={classes.cardName}>{s.name}</Typography>
                <Typography className={classes.cardNums}>
                  {t("cardNums", {
                    clients: s.clients,
                    visits: s.visits30d,
                    won: s.won30d
                  })}
                </Typography>
              </div>
            ))}
            {summary.withoutOwner > 0 && (
              <div
                className={`${classes.card} ${owner === "none" ? classes.cardActive : ""}`}
                onClick={() => setOwner(owner === "none" ? "" : "none")}
              >
                <Typography className={classes.cardName}>
                  {t("withoutOwner")}
                </Typography>
                <Typography className={classes.cardNums}>
                  {t("withoutOwnerNums", { n: summary.withoutOwner })}
                </Typography>
              </div>
            )}
          </div>
        )}

        {data.canTransfer && selected.length > 0 && (
          <div className={classes.transfer} data-testid="wallet-transfer">
            <Typography variant="body2" style={{ fontWeight: 600 }}>
              {t("selected", { n: selected.length })}
            </Typography>
            <FormControl
              size="small"
              variant="outlined"
              style={{ minWidth: 200 }}
            >
              <InputLabel>{t("transferTo")}</InputLabel>
              <Select
                label={t("transferTo")}
                value={target}
                onChange={e => setTarget(e.target.value)}
              >
                <MenuItem value="none">{t("withoutOwner")}</MenuItem>
                {users.map(u => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              color="primary"
              variant="contained"
              size="small"
              disabled={!target}
              onClick={doTransfer}
            >
              {t("transfer")}
            </Button>
          </div>
        )}

        <Table size="small" data-testid="wallet-table">
          <TableHead>
            <TableRow>
              {data.canTransfer && <TableCell padding="checkbox" />}
              <TableCell>{t("cols.client")}</TableCell>
              {canSeeAll && <TableCell>{t("cols.owner")}</TableCell>}
              <TableCell>{t("cols.since")}</TableCell>
              <TableCell>{t("cols.lastVisit")}</TableCell>
              <TableCell>{t("cols.lastMessage")}</TableCell>
              <TableCell>{t("cols.deals")}</TableCell>
              <TableCell>{t("cols.flows")}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(c => (
              <TableRow key={c.id} hover>
                {data.canTransfer && (
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={selected.includes(c.id)}
                      onChange={() => toggle(c.id)}
                    />
                  </TableCell>
                )}
                <TableCell>
                  <Box
                    style={{ display: "flex", gap: 10, alignItems: "center" }}
                  >
                    <Avatar
                      src={c.profilePicUrl || undefined}
                      style={{ width: 30, height: 30, fontSize: 13 }}
                    >
                      {(c.name || "?").slice(0, 1)}
                    </Avatar>
                    <div>
                      <Typography variant="body2" style={{ fontWeight: 500 }}>
                        {c.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {phone(c.number)}
                      </Typography>
                    </div>
                  </Box>
                </TableCell>
                {canSeeAll && (
                  <TableCell>{c.ownerName || t("withoutOwner")}</TableCell>
                )}
                <TableCell>{fmtDate(c.walletAssignedAt)}</TableCell>
                <TableCell>
                  {c.lastVisitAt ? fmtDate(c.lastVisitAt) : "–"}
                  {c.visits > 1 && (
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                    >
                      {t("visitsCount", { n: c.visits })}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>{ago(c.lastMessageAt)}</TableCell>
                <TableCell>
                  <div className={classes.chips}>
                    {(c.openDeals || []).map(d => (
                      <Tooltip key={d.id} title={d.title}>
                        <Chip
                          size="small"
                          label={`${d.pipeline} · ${d.stage}`}
                          style={{
                            background: alpha(d.color || "#64748B", 0.15)
                          }}
                        />
                      </Tooltip>
                    ))}
                    {!(c.openDeals || []).length && "–"}
                  </div>
                </TableCell>
                <TableCell>
                  <div className={classes.chips}>
                    {(c.activeFlows || []).map(f => (
                      <Chip
                        key={f.id}
                        size="small"
                        variant="outlined"
                        label={f.flow}
                      />
                    ))}
                    {!(c.activeFlows || []).length && "–"}
                  </div>
                </TableCell>
                <TableCell align="right">
                  {c.ticketUuid && (
                    <Tooltip title={t("openChat")}>
                      <Button
                        size="small"
                        onClick={() => history.push(`/tickets/${c.ticketUuid}`)}
                      >
                        <ChatOutlinedIcon fontSize="small" />
                      </Button>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {!rows.length && !loading && (
              <TableRow>
                <TableCell colSpan={9}>
                  <Typography variant="body2" color="textSecondary">
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <Box
          style={{ display: "flex", justifyContent: "center", marginTop: 12 }}
        >
          {loading && <CircularProgress size={20} />}
          {!loading && data.hasMore && (
            <Button size="small" onClick={() => load(page + 1)}>
              {t("more")}
            </Button>
          )}
        </Box>
      </Paper>
    </MainContainer>
  );
};

export default Wallet;
