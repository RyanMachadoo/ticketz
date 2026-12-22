import React, { useCallback, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Paper,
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
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import FileCopyOutlinedIcon from "@material-ui/icons/FileCopyOutlined";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import IntegrationsNav from "../../components/IntegrationsNav";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * Tokens de API por finalidade (17/12/2026, validado com o Ryan). Os tokens
 * antigos (do servidor, das configurações e das conexões) seguem valendo.
 */

const t = (k, o) =>
  i18n.t(`integrationsHub.tokens.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

const SCOPES = ["flows", "contacts", "messages"];

const useStyles = makeStyles(theme => ({
  paper: { flex: 1, overflowY: "auto", ...theme.scrollbarStyles },
  hint: { marginBottom: theme.spacing(1.5), maxWidth: 900 },
  scope: { alignItems: "flex-start", marginTop: 6 },
  scopeText: { display: "flex", flexDirection: "column", paddingTop: 9 },
  tokenBox: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: theme.spacing(1, 1.5),
    borderRadius: 8,
    fontFamily: "monospace",
    fontSize: 13,
    wordBreak: "break-all",
    backgroundColor: alpha(theme.palette.success.main, 0.1),
    border: `1px solid ${alpha(theme.palette.success.main, 0.4)}`
  }
}));

const fmtDate = v => (v ? new Date(v).toLocaleString() : "—");

const ApiTokens = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const allowed = can(user, "integrations.manage");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(null);
  const [created, setCreated] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/api-tokens");
      setRows(data);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (allowed) load();
  }, [load, allowed]);

  if (!allowed) {
    return (
      <MainContainer>
        <Typography color="textSecondary" style={{ padding: 16 }}>
          {i18n.t("integrationsHub.adminOnly")}
        </Typography>
      </MainContainer>
    );
  }

  const create = async () => {
    try {
      const { data } = await api.post("/api-tokens", creating);
      setCreating(null);
      setCreated(data);
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const toggle = async row => {
    try {
      await api.put(`/api-tokens/${row.id}`, { isActive: !row.isActive });
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const remove = async () => {
    const row = confirm;
    setConfirm(null);
    try {
      await api.delete(`/api-tokens/${row.id}`);
      toast.success(t("deleted"));
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const copy = text => {
    try {
      navigator.clipboard.writeText(text);
      toast.success(i18n.t("integrationsHub.copied"));
    } catch {
      // sem área de transferência
    }
  };

  const toggleScope = s =>
    setCreating(c => ({
      ...c,
      scopes: c.scopes.includes(s)
        ? c.scopes.filter(x => x !== s)
        : [...c.scopes, s]
    }));

  return (
    <MainContainer>
      <ConfirmationModal
        title={confirm?.name || ""}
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
            onClick={() => setCreating({ name: "", scopes: [] })}
            data-testid="token-new"
          >
            {t("new")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <IntegrationsNav />
      <Typography
        variant="body2"
        color="textSecondary"
        className={classes.hint}
      >
        {t("hint")}
      </Typography>

      <Paper variant="outlined" className={classes.paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("col.name")}</TableCell>
              <TableCell>{t("col.scopes")}</TableCell>
              <TableCell>{t("col.hint")}</TableCell>
              <TableCell>{t("col.created")}</TableCell>
              <TableCell>{t("col.lastUsed")}</TableCell>
              <TableCell align="center">{t("col.active")}</TableCell>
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
                <TableRow key={r.id} data-testid={`token-row-${r.id}`}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>
                    {r.scopes.map(s => (
                      <Chip
                        key={s}
                        size="small"
                        label={t(`scope.${s}`)}
                        style={{ margin: 2 }}
                      />
                    ))}
                  </TableCell>
                  <TableCell style={{ fontFamily: "monospace" }}>
                    {r.tokenHint ? `api_…${r.tokenHint}` : "—"}
                  </TableCell>
                  <TableCell>{fmtDate(r.createdAt)}</TableCell>
                  <TableCell>{fmtDate(r.lastUsedAt)}</TableCell>
                  <TableCell align="center">
                    <Switch
                      size="small"
                      color="primary"
                      checked={r.isActive}
                      onChange={() => toggle(r)}
                    />
                  </TableCell>
                  <TableCell align="right">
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
        open={!!creating}
        onClose={() => setCreating(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t("newTitle")}</DialogTitle>
        {creating && (
          <DialogContent>
            <TextField
              label={t("name")}
              placeholder={t("namePlaceholder")}
              value={creating.name}
              onChange={e => setCreating({ ...creating, name: e.target.value })}
              fullWidth
              autoFocus
              margin="dense"
              variant="outlined"
              inputProps={{ maxLength: 80, "data-testid": "token-name" }}
            />
            <Typography variant="subtitle2" style={{ marginTop: 12 }}>
              {t("scopesTitle")}
            </Typography>
            {SCOPES.map(s => (
              <FormControlLabel
                key={s}
                className={classes.scope}
                control={
                  <Checkbox
                    color="primary"
                    checked={creating.scopes.includes(s)}
                    onChange={() => toggleScope(s)}
                    data-testid={`token-scope-${s}`}
                  />
                }
                label={
                  <span className={classes.scopeText}>
                    <b>{t(`scope.${s}`)}</b>
                    <Typography variant="caption" color="textSecondary">
                      {t(`scopeHint.${s}`)}
                    </Typography>
                  </span>
                }
              />
            ))}
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setCreating(null)}>
            {i18n.t("integrationsHub.cancel")}
          </Button>
          <Button
            color="primary"
            variant="contained"
            disabled={!creating?.name?.trim() || !creating?.scopes?.length}
            onClick={create}
            data-testid="token-create"
          >
            {t("create")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={!!created}
        onClose={() => setCreated(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t("createdTitle")}</DialogTitle>
        {created && (
          <DialogContent>
            <Typography variant="body2" style={{ marginBottom: 12 }}>
              {t("createdWarning")}
            </Typography>
            <div className={classes.tokenBox} data-testid="token-value">
              <span style={{ flex: 1 }}>{created.token}</span>
              <Tooltip title={i18n.t("integrationsHub.copy")}>
                <IconButton size="small" onClick={() => copy(created.token)}>
                  <FileCopyOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </div>
            <Typography
              variant="caption"
              color="textSecondary"
              component="div"
              style={{ marginTop: 12 }}
            >
              {t("usage")}
            </Typography>
          </DialogContent>
        )}
        <DialogActions>
          <Button
            color="primary"
            variant="contained"
            onClick={() => setCreated(null)}
          >
            {t("done")}
          </Button>
        </DialogActions>
      </Dialog>
    </MainContainer>
  );
};

export default ApiTokens;
