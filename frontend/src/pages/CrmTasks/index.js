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
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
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
import ToggleButton from "@material-ui/lab/ToggleButton";
import ToggleButtonGroup from "@material-ui/lab/ToggleButtonGroup";
import CheckCircleOutlineIcon from "@material-ui/icons/CheckCircleOutline";
import ReplayIcon from "@material-ui/icons/Replay";
import EditIcon from "@material-ui/icons/Edit";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import ChatIcon from "@material-ui/icons/ChatBubbleOutline";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import { ContactSelect } from "../../components/ContactSelect";
import { AuthContext } from "../../context/Auth/AuthContext";
import { seesTeam } from "../../helpers/access";
import { SocketContext } from "../../context/Socket/SocketContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * Tarefas do CRM (18/12/2026): retornos com prazo e responsável, criados por
 * pessoas ou pelo agente de IA. No horário, o responsável recebe aviso.
 */

const t = (k, o) =>
  i18n.t(`crmTasks.${k}`, { ...o, interpolation: { escapeValue: false } });

const useStyles = makeStyles(theme => ({
  paper: { flex: 1, overflowY: "auto", ...theme.scrollbarStyles },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(1.5),
    alignItems: "center",
    marginBottom: theme.spacing(1.5),
    "& .MuiToggleButton-root": { textTransform: "none", padding: "4px 12px" }
  },
  overdue: { color: theme.palette.error.main, fontWeight: 700 },
  done: { textDecoration: "line-through", color: theme.palette.text.secondary },
  desc: {
    fontSize: 12.5,
    color: theme.palette.text.secondary,
    whiteSpace: "pre-wrap"
  }
}));

// datetime-local <-> ISO (horário do navegador)
const toLocalInput = d => {
  const date = d ? new Date(d) : new Date(Date.now() + 3600e3);
  const off = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - off).toISOString().slice(0, 16);
};
const fmt = d =>
  d
    ? new Date(d).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
      })
    : "—";

const CrmTasks = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const isAdmin = seesTeam(user);
  const [status, setStatus] = useState("today");
  const [scope, setScope] = useState("mine");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [edit, setEdit] = useState(null);
  const [deals, setDeals] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const timer = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/crm/tasks", {
        params: { status, scope }
      });
      setRows(data);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  }, [status, scope]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  useEffect(() => {
    api
      .get("/users/list")
      .then(({ data }) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]));
  }, []);

  useEffect(() => {
    const socket = socketManager.GetSocket(user.companyId);
    const refresh = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(load, 400);
    };
    socket.on(`company-${user.companyId}-crmTask`, refresh);
    return () => {
      clearTimeout(timer.current);
      socket.disconnect();
    };
  }, [socketManager, user.companyId, load]);

  useEffect(() => {
    if (!edit?.contactId) {
      setDeals([]);
      return;
    }
    api
      .get(`/crm/contacts/${edit.contactId}/deals`)
      .then(({ data }) =>
        setDeals(
          (Array.isArray(data) ? data : []).filter(d => d.status === "open")
        )
      )
      .catch(() => setDeals([]));
  }, [edit?.contactId]);

  const openNew = () =>
    setEdit({
      title: "",
      description: "",
      dueAt: toLocalInput(null),
      assigneeId: user.id,
      contactId: null,
      dealId: ""
    });

  const openEdit = row =>
    setEdit({
      id: row.id,
      title: row.title,
      description: row.description || "",
      dueAt: toLocalInput(row.dueAt),
      assigneeId: row.assignee?.id || "",
      contactId: row.contact?.id || null,
      contactLabel: row.contact
        ? `${row.contact.name} (${row.contact.number})`
        : "",
      dealId: row.deal?.id || ""
    });

  const save = async () => {
    const body = {
      title: edit.title,
      description: edit.description,
      dueAt: new Date(edit.dueAt).toISOString(),
      assigneeId: edit.assigneeId || null
    };
    try {
      if (edit.id) await api.put(`/crm/tasks/${edit.id}`, body);
      else
        await api.post("/crm/tasks", {
          ...body,
          contactId: edit.contactId,
          dealId: edit.dealId || null
        });
      toast.success(t("saved"));
      setEdit(null);
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const setDone = async (row, done) => {
    try {
      await api.put(`/crm/tasks/${row.id}`, { status: done ? "done" : "open" });
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const remove = async () => {
    const row = confirm;
    setConfirm(null);
    try {
      await api.delete(`/crm/tasks/${row.id}`);
      load();
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <MainContainer>
      <ConfirmationModal
        title={confirm?.title || ""}
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={remove}
      >
        {t("confirmDelete")}
      </ConfirmationModal>
      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            onClick={openNew}
            data-testid="task-new"
          >
            {t("new")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>

      <div className={classes.filters}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={status}
          onChange={(e, v) => v && setStatus(v)}
        >
          <ToggleButton value="today" data-testid="tasks-today">
            {t("filters.today")}
          </ToggleButton>
          <ToggleButton value="open" data-testid="tasks-open">
            {t("filters.open")}
          </ToggleButton>
          <ToggleButton value="overdue" data-testid="tasks-overdue">
            {t("filters.overdue")}
          </ToggleButton>
          <ToggleButton value="done" data-testid="tasks-done">
            {t("filters.done")}
          </ToggleButton>
        </ToggleButtonGroup>
        {isAdmin && (
          <ToggleButtonGroup
            exclusive
            size="small"
            value={scope}
            onChange={(e, v) => v && setScope(v)}
          >
            <ToggleButton value="mine">{t("filters.mine")}</ToggleButton>
            <ToggleButton value="all" data-testid="tasks-all">
              {t("filters.all")}
            </ToggleButton>
          </ToggleButtonGroup>
        )}
      </div>

      <Paper variant="outlined" className={classes.paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" />
              <TableCell>{t("col.task")}</TableCell>
              <TableCell>{t("col.client")}</TableCell>
              <TableCell>{t("col.due")}</TableCell>
              <TableCell>{t("col.assignee")}</TableCell>
              <TableCell>{t("col.origin")}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRowSkeleton columns={7} />
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="textSecondary" style={{ padding: 16 }}>
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map(r => (
                <TableRow key={r.id} data-testid={`task-row-${r.id}`}>
                  <TableCell padding="checkbox">
                    {r.status === "open" ? (
                      <Tooltip title={t("complete")}>
                        <IconButton
                          size="small"
                          onClick={() => setDone(r, true)}
                          data-testid={`task-done-${r.id}`}
                        >
                          <CheckCircleOutlineIcon />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <Tooltip title={t("reopen")}>
                        <IconButton
                          size="small"
                          onClick={() => setDone(r, false)}
                        >
                          <ReplayIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell>
                    <div
                      className={r.status !== "open" ? classes.done : undefined}
                      style={{ fontWeight: 600 }}
                    >
                      {r.title}
                    </div>
                    {r.description && (
                      <div className={classes.desc}>{r.description}</div>
                    )}
                    {r.deal && (
                      <Chip
                        size="small"
                        label={r.deal.title}
                        style={{ marginTop: 4 }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    {r.contact ? (
                      <>
                        {r.contact.name}
                        <div className={classes.desc}>{r.contact.number}</div>
                      </>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell
                    className={r.overdue ? classes.overdue : undefined}
                  >
                    {fmt(r.dueAt)}
                    {r.overdue && (
                      <div style={{ fontSize: 11 }}>{t("late")}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    {r.assigneeAgent ? (
                      <Tooltip title={t("aiAssigneeHint")}>
                        <Chip
                          size="small"
                          color="primary"
                          variant="outlined"
                          label={`🤖 ${r.assigneeAgent.name}`}
                          data-testid="task-ai-assignee"
                        />
                      </Tooltip>
                    ) : (
                      r.assignee?.name || t("noAssignee")
                    )}
                  </TableCell>
                  <TableCell>
                    {r.createdByAgent ? (
                      <Chip
                        size="small"
                        label={`🤖 ${r.createdByAgent.name}`}
                      />
                    ) : (
                      <span className={classes.desc}>{t("byPerson")}</span>
                    )}
                  </TableCell>
                  <TableCell align="right" style={{ whiteSpace: "nowrap" }}>
                    {r.ticketUuid && (
                      <Tooltip title={t("openChat")}>
                        <IconButton
                          size="small"
                          onClick={() =>
                            history.push(`/tickets/${r.ticketUuid}`)
                          }
                        >
                          <ChatIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title={t("edit")}>
                      <IconButton
                        size="small"
                        onClick={() => openEdit(r)}
                        data-testid={`task-edit-${r.id}`}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("delete")}>
                      <IconButton size="small" onClick={() => setConfirm(r)}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <Dialog
        open={!!edit}
        onClose={() => setEdit(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{edit?.id ? t("editTitle") : t("newTitle")}</DialogTitle>
        {edit && (
          <DialogContent>
            <TextField
              label={t("f.title")}
              value={edit.title}
              onChange={e => setEdit({ ...edit, title: e.target.value })}
              fullWidth
              autoFocus
              variant="outlined"
              margin="dense"
              inputProps={{ maxLength: 160, "data-testid": "task-title" }}
            />
            <TextField
              label={t("f.due")}
              type="datetime-local"
              value={edit.dueAt}
              onChange={e => setEdit({ ...edit, dueAt: e.target.value })}
              fullWidth
              variant="outlined"
              margin="dense"
              InputLabelProps={{ shrink: true }}
              inputProps={{ "data-testid": "task-due" }}
            />
            <FormControl variant="outlined" margin="dense" fullWidth>
              <InputLabel>{t("f.assignee")}</InputLabel>
              <Select
                label={t("f.assignee")}
                value={edit.assigneeId || ""}
                onChange={e => setEdit({ ...edit, assigneeId: e.target.value })}
              >
                {users.map(u => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {edit.id ? (
              edit.contactLabel && (
                <Typography variant="body2" style={{ margin: "8px 0" }}>
                  {t("f.client")}: {edit.contactLabel}
                </Typography>
              )
            ) : (
              <>
                <ContactSelect
                  label={t("f.client")}
                  margin="dense"
                  onSelected={id =>
                    setEdit(e => ({ ...e, contactId: id, dealId: "" }))
                  }
                />
                {deals.length > 0 && (
                  <FormControl variant="outlined" margin="dense" fullWidth>
                    <InputLabel>{t("f.deal")}</InputLabel>
                    <Select
                      label={t("f.deal")}
                      value={edit.dealId}
                      onChange={e =>
                        setEdit({ ...edit, dealId: e.target.value })
                      }
                    >
                      <MenuItem value="">
                        <em>{t("f.noDeal")}</em>
                      </MenuItem>
                      {deals.map(d => (
                        <MenuItem key={d.id} value={d.id}>
                          {d.title}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </>
            )}
            <TextField
              label={t("f.description")}
              value={edit.description}
              onChange={e => setEdit({ ...edit, description: e.target.value })}
              fullWidth
              multiline
              minRows={3}
              variant="outlined"
              margin="dense"
            />
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setEdit(null)}>{t("cancel")}</Button>
          <Button
            color="primary"
            variant="contained"
            onClick={save}
            disabled={!edit?.title?.trim() || !edit?.dueAt}
            data-testid="task-save"
          >
            {t("save")}
          </Button>
        </DialogActions>
      </Dialog>
    </MainContainer>
  );
};

export default CrmTasks;
