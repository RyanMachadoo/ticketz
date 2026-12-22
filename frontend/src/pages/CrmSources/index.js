import React, { useContext, useEffect, useState } from "react";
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
import { DeleteOutline, Edit, VpnKey, FileCopy } from "@material-ui/icons";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import IntegrationsNav from "../../components/IntegrationsNav";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";
import { getBackendURL } from "../../services/config";

const useStyles = makeStyles(theme => ({
  mainPaper: {
    flex: 1,
    padding: theme.spacing(2),
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  code: {
    fontFamily: "monospace",
    fontSize: 12,
    background: theme.palette.type === "dark" ? "#222" : "#F5F5F5",
    borderRadius: 4,
    padding: 10,
    whiteSpace: "pre-wrap",
    wordBreak: "break-all"
  }
}));

const t = (k, o) => i18n.t(`crmSources.${k}`, o);
const fmt = v => (v ? new Date(v).toLocaleString("pt-BR") : "–");

/**
 * Fontes de dados do CRM (fase 4): sistemas que enviam registros e eventos
 * (Bravos, Newcon, Locadora e fontes novas). Um token por fonte, mostrado uma
 * única vez ao gerar.
 */
const CrmSources = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const isAdmin = can(user, "integrations.manage");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null); // {id?, key, name, description}
  const [newToken, setNewToken] = useState(null); // {token, source}
  const [confirm, setConfirm] = useState(null); // {type, source}

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/crm/sources");
      setSources(data);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  const save = async () => {
    try {
      if (edit.id) {
        await api.put(`/crm/sources/${edit.id}`, {
          name: edit.name,
          description: edit.description
        });
      } else {
        await api.post("/crm/sources", edit);
      }
      toast.success(t("toasts.saved"));
      setEdit(null);
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const toggle = async (s, isActive) => {
    try {
      await api.put(`/crm/sources/${s.id}`, { isActive });
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const runConfirm = async () => {
    const { type, source } = confirm;
    setConfirm(null);
    try {
      if (type === "token") {
        const { data } = await api.post(`/crm/sources/${source.id}/token`);
        setNewToken(data);
      } else if (type === "revoke") {
        await api.delete(`/crm/sources/${source.id}/token`);
        toast.success(t("toasts.revoked"));
      } else if (type === "delete") {
        await api.delete(`/crm/sources/${source.id}`);
        toast.success(t("toasts.deleted"));
      }
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const copy = text => {
    try {
      navigator.clipboard.writeText(text);
      toast.success(t("toasts.copied"));
    } catch (e) {
      // sem clipboard: o usuário copia manualmente
    }
  };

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

  const confirmText = confirm
    ? {
        token: confirm.source.hasToken
          ? t("confirm.rotate")
          : t("confirm.generate"),
        revoke: t("confirm.revoke"),
        delete: t("confirm.delete", { count: confirm.source.records })
      }[confirm.type]
    : "";
  const base = getBackendURL ? getBackendURL() : "";

  return (
    <MainContainer>
      <ConfirmationModal
        title={confirm ? `${confirm.source.name}` : ""}
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
      >
        {confirmText}
      </ConfirmationModal>

      <Dialog
        open={!!edit}
        onClose={() => setEdit(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{edit?.id ? t("edit") : t("new")}</DialogTitle>
        <DialogContent>
          <TextField
            label={t("fields.key")}
            value={edit?.key || ""}
            disabled={!!edit?.id}
            onChange={e =>
              setEdit({ ...edit, key: e.target.value.toLowerCase() })
            }
            helperText={t("fields.keyHint")}
            variant="outlined"
            margin="dense"
            fullWidth
          />
          <TextField
            label={t("fields.name")}
            value={edit?.name || ""}
            onChange={e => setEdit({ ...edit, name: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
          />
          <TextField
            label={t("fields.description")}
            value={edit?.description || ""}
            onChange={e => setEdit({ ...edit, description: e.target.value })}
            variant="outlined"
            margin="dense"
            fullWidth
            multiline
            minRows={2}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEdit(null)}>
            {i18n.t("flows.buttons.cancel")}
          </Button>
          <Button
            color="primary"
            variant="contained"
            disabled={!edit?.name?.trim() || !edit?.key?.trim()}
            onClick={save}
          >
            {i18n.t("flows.buttons.save")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={!!newToken}
        onClose={() => setNewToken(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t("token.title", { name: newToken?.source?.name })}
        </DialogTitle>
        <DialogContent>
          <Typography
            variant="body2"
            style={{ color: "#B71C1C", marginBottom: 8 }}
          >
            {t("token.once")}
          </Typography>
          <Box style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Box
              className={classes.code}
              style={{ flex: 1 }}
              data-testid="new-token"
            >
              {newToken?.token}
            </Box>
            <Tooltip title={t("copy")}>
              <IconButton onClick={() => copy(newToken?.token)}>
                <FileCopy />
              </IconButton>
            </Tooltip>
          </Box>
          <Typography variant="subtitle2" style={{ marginTop: 12 }}>
            {t("token.test")}
          </Typography>
          <Box className={classes.code}>
            {`curl -H "Authorization: Bearer ${newToken?.token || "<token>"}" ${base}/integrations/ping`}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            color="primary"
            variant="contained"
            onClick={() => setNewToken(null)}
          >
            {t("token.done")}
          </Button>
        </DialogActions>
      </Dialog>

      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            onClick={() => setEdit({ key: "", name: "", description: "" })}
          >
            {t("new")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <IntegrationsNav />

      <Paper className={classes.mainPaper} variant="outlined">
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ marginBottom: 12 }}
        >
          {t("hint")}
        </Typography>
        <Table size="small" data-testid="sources-table">
          <TableHead>
            <TableRow>
              <TableCell>{t("cols.source")}</TableCell>
              <TableCell>{t("cols.key")}</TableCell>
              <TableCell>{t("cols.token")}</TableCell>
              <TableCell align="right">{t("cols.records")}</TableCell>
              <TableCell>{t("cols.lastSeen")}</TableCell>
              <TableCell>{t("cols.lastRecord")}</TableCell>
              <TableCell>{t("cols.lastEvent")}</TableCell>
              <TableCell align="center">{t("cols.active")}</TableCell>
              <TableCell align="center">{t("cols.actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRowSkeleton columns={9} />
            ) : (
              sources.map(s => (
                <TableRow key={s.id} data-testid={`source-${s.key}`}>
                  <TableCell>
                    <Typography variant="body2" style={{ fontWeight: 600 }}>
                      {s.name}
                    </Typography>
                    {s.description && (
                      <Typography variant="caption" color="textSecondary">
                        {s.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <code>{s.key}</code>
                  </TableCell>
                  <TableCell>
                    {s.hasToken ? (
                      <Tooltip
                        title={`${t("token.created")}: ${fmt(s.tokenCreatedAt)}`}
                      >
                        <Chip size="small" label={`••••${s.tokenHint || ""}`} />
                      </Tooltip>
                    ) : (
                      <Chip
                        size="small"
                        style={{ background: "#FFF3E0" }}
                        label={t("token.none")}
                      />
                    )}
                  </TableCell>
                  <TableCell align="right">
                    {Number(s.records || 0).toLocaleString("pt-BR")}
                  </TableCell>
                  <TableCell>{fmt(s.lastSeenAt)}</TableCell>
                  <TableCell>{fmt(s.lastRecordAt)}</TableCell>
                  <TableCell>{fmt(s.lastEventAt)}</TableCell>
                  <TableCell align="center">
                    <Switch
                      color="primary"
                      checked={!!s.isActive}
                      onChange={e => toggle(s, e.target.checked)}
                    />
                  </TableCell>
                  <TableCell align="center" style={{ whiteSpace: "nowrap" }}>
                    <Tooltip
                      title={
                        s.hasToken ? t("actions.rotate") : t("actions.generate")
                      }
                    >
                      <IconButton
                        size="small"
                        onClick={() => setConfirm({ type: "token", source: s })}
                        data-testid={`token-${s.key}`}
                      >
                        <VpnKey />
                      </IconButton>
                    </Tooltip>
                    {s.hasToken && (
                      <Tooltip title={t("actions.revoke")}>
                        <Button
                          size="small"
                          onClick={() =>
                            setConfirm({ type: "revoke", source: s })
                          }
                        >
                          {t("actions.revokeShort")}
                        </Button>
                      </Tooltip>
                    )}
                    <IconButton
                      size="small"
                      onClick={() =>
                        setEdit({
                          id: s.id,
                          key: s.key,
                          name: s.name,
                          description: s.description
                        })
                      }
                    >
                      <Edit />
                    </IconButton>
                    <Tooltip
                      title={
                        s.isActive
                          ? t("actions.disableToDelete")
                          : t("actions.delete")
                      }
                    >
                      <span>
                        <IconButton
                          size="small"
                          disabled={s.isActive}
                          onClick={() =>
                            setConfirm({ type: "delete", source: s })
                          }
                        >
                          <DeleteOutline />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <Typography variant="subtitle2" style={{ marginTop: 16 }}>
          {t("howTo")}
        </Typography>
        <Box className={classes.code}>
          {`POST ${base}/integrations/records
Authorization: Bearer <token da fonte>
{
  "registros": [{
    "tipo": "os", "id": "OS-12345",
    "numero": "5516999999999", "documento": "529.982.247-25", "nome": "Maria",
    "titulo": "O.S 12345 - Revisão 20 mil", "status": "Encerrada",
    "data": "2026-11-27T10:00:00-03:00", "valor": 1234.56,
    "campos": { "Placa": "ABC1D23", "Modelo": "Polo" },
    "evento": "os_encerrada"
  }]
}`}
        </Box>
        <Typography variant="caption" color="textSecondary">
          {t("howToHint")}
        </Typography>
      </Paper>
    </MainContainer>
  );
};

export default CrmSources;
