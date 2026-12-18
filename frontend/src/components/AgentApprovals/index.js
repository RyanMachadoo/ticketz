import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles, alpha } from "@material-ui/core/styles";
import { Button, Chip, Paper, Typography } from "@material-ui/core";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * Pendências das ações da IA (18/12/2026). Usado na tela "Aprovações da IA"
 * e no topo do atendimento (só as pendentes daquela conversa).
 */

const t = (k, o) =>
  i18n.t(`aiApprovals.${k}`, { ...o, interpolation: { escapeValue: false } });

const COLORS = {
  pending: "#B45309",
  approved: "#15803D",
  rejected: "#6B7280",
  failed: "#B91C1C"
};

const useStyles = makeStyles(theme => ({
  item: {
    display: "flex",
    gap: theme.spacing(1.5),
    alignItems: "center",
    padding: theme.spacing(1.25, 1.5),
    marginBottom: theme.spacing(1),
    borderRadius: 10
  },
  compact: {
    margin: 0,
    borderRadius: 0,
    borderLeft: 0,
    borderRight: 0,
    backgroundColor: alpha("#F59E0B", 0.08)
  },
  main: { flex: 1, minWidth: 0 },
  summary: { fontWeight: 600, fontSize: 14 },
  meta: { fontSize: 12.5, color: theme.palette.text.secondary },
  actions: { display: "flex", gap: theme.spacing(1), flex: "none" }
}));

const fmt = d =>
  d
    ? new Date(d).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
      })
    : "";

const AgentApprovals = ({
  status = "pending",
  ticketId,
  compact = false,
  onCount
}) => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(null);
  const timer = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/ai-approvals", {
        params: { status, ticketId }
      });
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!compact) toastError(err);
    }
  }, [status, ticketId, compact]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (typeof onCount === "function") onCount(rows.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length]);

  useEffect(() => {
    const socket = socketManager.GetSocket(user.companyId);
    const refresh = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(load, 300);
    };
    socket.on(`company-${user.companyId}-agentApproval`, refresh);
    return () => {
      clearTimeout(timer.current);
      socket.disconnect();
    };
  }, [socketManager, user.companyId, load]);

  const decide = async (row, approve) => {
    setBusy(row.id);
    try {
      const { data } = await api.post(
        `/ai-approvals/${row.id}/${approve ? "approve" : "reject"}`
      );
      if (data.status === "failed") toast.error(data.result);
      else toast.success(approve ? t("approved") : t("rejected"));
      load();
    } catch (err) {
      toastError(err);
    } finally {
      setBusy(null);
    }
  };

  const visible = compact ? rows.filter(r => r.canDecide) : rows;
  if (compact && !visible.length) return null;

  return (
    <div data-testid={compact ? "ticket-approvals" : "approvals-list"}>
      {!compact && !visible.length && (
        <Typography color="textSecondary" style={{ padding: 16 }}>
          {status === "pending" ? t("emptyPending") : t("empty")}
        </Typography>
      )}
      {visible.map(r => (
        <Paper
          key={r.id}
          variant="outlined"
          className={`${classes.item} ${compact ? classes.compact : ""}`}
          data-testid={`approval-${r.id}`}
        >
          <div className={classes.main}>
            <div className={classes.summary}>
              {compact && "🤖 "}
              {r.summary}
            </div>
            <div className={classes.meta}>
              {!compact && r.contact && `${r.contact.name} · `}
              {r.agent ? `${r.agent.name} · ` : ""}
              {fmt(r.createdAt)}
              {r.approver && !compact
                ? ` · ${t("approver")}: ${r.approver.name}`
                : ""}
            </div>
            {r.result && <div className={classes.meta}>{r.result}</div>}
          </div>
          {!compact && (
            <Chip
              size="small"
              label={t(`status.${r.status}`)}
              style={{ backgroundColor: COLORS[r.status], color: "#fff" }}
            />
          )}
          <div className={classes.actions}>
            {!compact && r.ticketUuid && (
              <Button
                size="small"
                onClick={() => history.push(`/tickets/${r.ticketUuid}`)}
              >
                {t("openChat")}
              </Button>
            )}
            {r.status === "pending" && r.canDecide && (
              <>
                <Button
                  size="small"
                  onClick={() => decide(r, false)}
                  disabled={busy === r.id}
                  data-testid={`approval-reject-${r.id}`}
                >
                  {t("reject")}
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  onClick={() => decide(r, true)}
                  disabled={busy === r.id}
                  data-testid={`approval-approve-${r.id}`}
                >
                  {t("approve")}
                </Button>
              </>
            )}
          </div>
        </Paper>
      ))}
    </div>
  );
};

export default AgentApprovals;
