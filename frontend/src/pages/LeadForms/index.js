import React, { useCallback, useContext, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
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
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import EditIcon from "@material-ui/icons/Edit";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import CodeIcon from "@material-ui/icons/Code";
import ListAltIcon from "@material-ui/icons/ListAlt";
import FileCopyOutlinedIcon from "@material-ui/icons/FileCopyOutlined";
import WarningIcon from "@material-ui/icons/WarningRounded";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import IntegrationsNav from "../../components/IntegrationsNav";
import { AuthContext } from "../../context/Auth/AuthContext";
import { getBackendURL } from "../../services/config";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * Formulários de sites e landing pages (17/12/2026, validado com o Ryan).
 * Cada envio cria/acha o contato pelo telefone e dispara o evento do
 * formulário nos fluxos com gatilho "Evento da API".
 */

const t = (k, o) =>
  i18n.t(`integrationsHub.forms.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

const useStyles = makeStyles(theme => ({
  paper: {
    flex: 1,
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  hint: { marginBottom: theme.spacing(1.5), maxWidth: 900 },
  mono: { fontFamily: "monospace", fontSize: 12.5 },
  warn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    fontSize: 12,
    color: theme.palette.warning.dark,
    "& svg": { fontSize: 16 }
  },
  code: {
    position: "relative",
    margin: 0,
    padding: theme.spacing(1.5),
    paddingRight: 44,
    borderRadius: 8,
    fontSize: 12,
    lineHeight: 1.5,
    whiteSpace: "pre-wrap",
    wordBreak: "break-all",
    backgroundColor: alpha(theme.palette.text.primary, 0.05),
    border: `1px solid ${theme.palette.divider}`,
    maxHeight: 360,
    overflowY: "auto"
  },
  copyBtn: { position: "absolute", top: 6, right: 6 },
  urlBox: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: theme.spacing(0.75, 1.25),
    borderRadius: 8,
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    fontFamily: "monospace",
    fontSize: 13,
    wordBreak: "break-all",
    marginBottom: theme.spacing(1.5)
  },
  fieldRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: theme.spacing(1)
  },
  payload: {
    fontFamily: "monospace",
    fontSize: 11.5,
    whiteSpace: "pre-wrap",
    wordBreak: "break-all",
    maxWidth: 380
  }
}));

const STATUS_COLORS = {
  ok: "#15803D",
  invalid: "#B45309",
  spam: "#6B7280",
  error: "#B91C1C"
};

const fmtDate = v => (v ? new Date(v).toLocaleString() : "—");

const emptyForm = {
  name: "",
  eventKey: "",
  allowedOrigins: "",
  redirectUrl: "",
  telefone: "",
  nome: "",
  email: "",
  isActive: true
};

const CopyBlock = ({ text, classes, testid }) => {
  const copy = () => {
    try {
      navigator.clipboard.writeText(text);
      toast.success(i18n.t("integrationsHub.copied"));
    } catch {
      // sem área de transferência
    }
  };
  return (
    <pre className={classes.code} data-testid={testid}>
      {text}
      <Tooltip title={i18n.t("integrationsHub.copy")}>
        <IconButton size="small" className={classes.copyBtn} onClick={copy}>
          <FileCopyOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </pre>
  );
};

const snippets = (url, form) => {
  const html = `<form action="${url}" method="POST">
  <input name="nome" placeholder="Seu nome" required>
  <input name="telefone" placeholder="WhatsApp com DDD" required>
  <input name="email" type="email" placeholder="E-mail">
  <!-- campos extras chegam no fluxo como {evento.nome_do_campo} -->
  <input type="hidden" name="modelo" value="T-Cross">
  <!-- anti-robô: deixe escondido e vazio -->
  <input name="_hp" style="display:none" tabindex="-1" autocomplete="off">
  <!-- UTMs da URL da página -->
  <input type="hidden" name="utm_source"><input type="hidden" name="utm_medium">
  <input type="hidden" name="utm_campaign">
  <button type="submit">Quero ser atendido</button>
</form>
<script>
  // copia as UTMs da URL para o formulário
  var p = new URLSearchParams(location.search);
  ["utm_source","utm_medium","utm_campaign"].forEach(function (k) {
    var el = document.querySelector('[name="' + k + '"]');
    if (el && p.get(k)) el.value = p.get(k);
  });
</script>`;
  const js = `const p = new URLSearchParams(location.search);
await fetch("${url}", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    nome: "Maria",
    telefone: "16 99999-9999",
    email: "maria@email.com",
    modelo: "T-Cross",
    utm_source: p.get("utm_source"),
    utm_campaign: p.get("utm_campaign")
  })
});
// resposta: { ok: true, resultados: [{ contatoId, fluxosIniciados }] }`;
  const server = `POST ${url}
Content-Type: application/json

{ "nome": "Maria", "telefone": "5516999999999", "email": "maria@email.com" }

• RD Station (webhook de conversão): envia { "leads": [ ... ] } — cada lead é processado.
• Elementor / WordPress: use "Webhook" com esta URL; campos aninhados são lidos.
• Envios de servidor (sem navegador) não passam pela lista de sites permitidos.
• Evento disparado nos fluxos: "${form.eventKey}"`;
  return { html, js, server };
};

const LeadForms = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [install, setInstall] = useState(null);
  const [installTab, setInstallTab] = useState("html");
  const [subs, setSubs] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const base = getBackendURL().replace(/\/$/, "");
  const formUrl = f => `${base}/public/forms/${f.publicKey}`;

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/lead-forms");
      setForms(data);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user.profile === "admin") load();
  }, [load, user.profile]);

  if (user.profile !== "admin") {
    return (
      <MainContainer>
        <Typography color="textSecondary" style={{ padding: 16 }}>
          {i18n.t("integrationsHub.adminOnly")}
        </Typography>
      </MainContainer>
    );
  }

  const openEdit = f =>
    setEdit(
      f
        ? {
            id: f.id,
            name: f.name,
            eventKey: f.eventKey,
            allowedOrigins: (f.allowedOrigins || []).join("\n"),
            redirectUrl: f.redirectUrl || "",
            telefone: (f.fieldMap?.telefone || []).join(", "),
            nome: (f.fieldMap?.nome || []).join(", "),
            email: (f.fieldMap?.email || []).join(", "),
            isActive: f.isActive
          }
        : { ...emptyForm }
    );

  const save = async () => {
    setSaving(true);
    const body = {
      name: edit.name,
      eventKey: edit.eventKey,
      allowedOrigins: edit.allowedOrigins,
      redirectUrl: edit.redirectUrl,
      fieldMap: { telefone: edit.telefone, nome: edit.nome, email: edit.email },
      isActive: edit.isActive
    };
    try {
      const { data } = edit.id
        ? await api.put(`/lead-forms/${edit.id}`, body)
        : await api.post("/lead-forms", body);
      toast.success(t("saved"));
      setEdit(null);
      await load();
      if (!edit.id) {
        setInstallTab("html");
        setInstall(data);
      }
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async f => {
    try {
      await api.put(`/lead-forms/${f.id}`, { isActive: !f.isActive });
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const openSubs = async f => {
    try {
      const { data } = await api.get(`/lead-forms/${f.id}/submissions`);
      setSubs({ form: f, rows: data });
    } catch (err) {
      toastError(err);
    }
  };

  const runConfirm = async () => {
    const { type, form } = confirm;
    setConfirm(null);
    try {
      if (type === "delete") {
        await api.delete(`/lead-forms/${form.id}`);
        toast.success(t("deleted"));
      } else {
        const { data } = await api.post(`/lead-forms/${form.id}/key`);
        toast.success(t("keyChanged"));
        setInstall(data);
      }
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const sn = install ? snippets(formUrl(install), install) : null;

  return (
    <MainContainer>
      <ConfirmationModal
        title={confirm ? confirm.form.name : ""}
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
      >
        {confirm?.type === "delete" ? t("confirmDelete") : t("confirmKey")}
      </ConfirmationModal>

      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            onClick={() => openEdit(null)}
            data-testid="form-new"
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
              <TableCell>{t("col.event")}</TableCell>
              <TableCell>{t("col.flows")}</TableCell>
              <TableCell align="center">{t("col.count")}</TableCell>
              <TableCell>{t("col.last")}</TableCell>
              <TableCell align="center">{t("col.active")}</TableCell>
              <TableCell align="right">{t("col.actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRowSkeleton columns={7} />
            ) : forms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="textSecondary" style={{ padding: 16 }}>
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              forms.map(f => (
                <TableRow key={f.id} data-testid={`form-row-${f.id}`}>
                  <TableCell>{f.name}</TableCell>
                  <TableCell className={classes.mono}>{f.eventKey}</TableCell>
                  <TableCell>
                    {f.flows.length ? (
                      f.flows.map(fl => (
                        <Chip
                          key={fl.id}
                          size="small"
                          label={fl.name}
                          clickable
                          onClick={() => history.push(`/flows/${fl.id}`)}
                          style={{ margin: 2 }}
                        />
                      ))
                    ) : (
                      <Tooltip title={t("noFlowHint", { event: f.eventKey })}>
                        <span
                          className={classes.warn}
                          data-testid="form-no-flow"
                        >
                          <WarningIcon />
                          {t("noFlow")}
                        </span>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell align="center">{f.submissionsCount}</TableCell>
                  <TableCell>{fmtDate(f.lastSubmissionAt)}</TableCell>
                  <TableCell align="center">
                    <Switch
                      size="small"
                      color="primary"
                      checked={f.isActive}
                      onChange={() => toggle(f)}
                    />
                  </TableCell>
                  <TableCell align="right" style={{ whiteSpace: "nowrap" }}>
                    <Tooltip title={t("install")}>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setInstallTab("html");
                          setInstall(f);
                        }}
                        data-testid={`form-install-${f.id}`}
                      >
                        <CodeIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("submissions")}>
                      <IconButton
                        size="small"
                        onClick={() => openSubs(f)}
                        data-testid={`form-subs-${f.id}`}
                      >
                        <ListAltIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("edit")}>
                      <IconButton
                        size="small"
                        onClick={() => openEdit(f)}
                        data-testid={`form-edit-${f.id}`}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("delete")}>
                      <IconButton
                        size="small"
                        onClick={() => setConfirm({ type: "delete", form: f })}
                      >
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

      {/* Cadastro / edição */}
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
              label={t("f.name")}
              value={edit.name}
              onChange={e => setEdit({ ...edit, name: e.target.value })}
              fullWidth
              margin="dense"
              variant="outlined"
              autoFocus
              inputProps={{ maxLength: 80, "data-testid": "form-name" }}
            />
            <TextField
              label={t("f.event")}
              value={edit.eventKey}
              onChange={e =>
                setEdit({ ...edit, eventKey: e.target.value.trim() })
              }
              helperText={t("f.eventHint")}
              fullWidth
              margin="dense"
              variant="outlined"
              inputProps={{ maxLength: 60, "data-testid": "form-event" }}
            />
            <TextField
              label={t("f.origins")}
              value={edit.allowedOrigins}
              onChange={e =>
                setEdit({ ...edit, allowedOrigins: e.target.value })
              }
              helperText={t("f.originsHint")}
              fullWidth
              multiline
              minRows={2}
              margin="dense"
              variant="outlined"
              inputProps={{ "data-testid": "form-origins" }}
            />
            <TextField
              label={t("f.redirect")}
              value={edit.redirectUrl}
              onChange={e => setEdit({ ...edit, redirectUrl: e.target.value })}
              helperText={t("f.redirectHint")}
              fullWidth
              margin="dense"
              variant="outlined"
              inputProps={{ "data-testid": "form-redirect" }}
            />
            <Typography variant="subtitle2" style={{ marginTop: 12 }}>
              {t("f.fields")}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {t("f.fieldsHint")}
            </Typography>
            <div className={classes.fieldRow}>
              {["telefone", "nome", "email"].map(k => (
                <TextField
                  key={k}
                  label={t(`f.${k}`)}
                  value={edit[k]}
                  onChange={e => setEdit({ ...edit, [k]: e.target.value })}
                  placeholder={t("f.default")}
                  margin="dense"
                  variant="outlined"
                  multiline
                  InputLabelProps={{ shrink: true }}
                />
              ))}
            </div>
            <div
              style={{ display: "flex", alignItems: "center", marginTop: 8 }}
            >
              <Switch
                color="primary"
                checked={edit.isActive}
                onChange={e => setEdit({ ...edit, isActive: e.target.checked })}
              />
              <Typography variant="body2">{t("f.active")}</Typography>
            </div>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setEdit(null)}>
            {i18n.t("integrationsHub.cancel")}
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={save}
            disabled={saving || !edit?.name?.trim()}
            data-testid="form-save"
          >
            {i18n.t("integrationsHub.save")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Como instalar */}
      <Dialog
        open={!!install}
        onClose={() => setInstall(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {install ? `${t("installTitle")} · ${install.name}` : ""}
        </DialogTitle>
        {install && (
          <DialogContent>
            <Typography variant="caption" color="textSecondary">
              {t("url")}
            </Typography>
            <div className={classes.urlBox} data-testid="form-url">
              {formUrl(install)}
            </div>
            <Tabs
              value={installTab}
              onChange={(e, v) => setInstallTab(v)}
              indicatorColor="primary"
              textColor="primary"
            >
              <Tab value="html" label={t("tabHtml")} />
              <Tab value="js" label={t("tabJs")} />
              <Tab
                value="server"
                label={t("tabServer")}
                data-testid="form-tab-server"
              />
            </Tabs>
            <div style={{ marginTop: 12 }}>
              <CopyBlock
                text={sn[installTab]}
                classes={classes}
                testid="form-snippet"
              />
            </div>
            <Typography
              variant="body2"
              color="textSecondary"
              style={{ marginTop: 12 }}
            >
              {t("installNote", { event: install.eventKey })}
            </Typography>
          </DialogContent>
        )}
        <DialogActions>
          <Button
            onClick={() => {
              const f = install;
              setInstall(null);
              setConfirm({ type: "key", form: f });
            }}
          >
            {t("newKey")}
          </Button>
          <Button color="primary" onClick={() => setInstall(null)}>
            {i18n.t("integrationsHub.close")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Últimos envios */}
      <Dialog
        open={!!subs}
        onClose={() => setSubs(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {subs ? `${t("submissions")} · ${subs.form.name}` : ""}
        </DialogTitle>
        {subs && (
          <DialogContent>
            {subs.rows.length === 0 ? (
              <Typography color="textSecondary">
                {t("noSubmissions")}
              </Typography>
            ) : (
              <Table size="small" data-testid="form-subs-table">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("s.date")}</TableCell>
                    <TableCell>{t("s.status")}</TableCell>
                    <TableCell>{t("s.contact")}</TableCell>
                    <TableCell>{t("s.site")}</TableCell>
                    <TableCell align="center">{t("s.flows")}</TableCell>
                    <TableCell>{t("s.details")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subs.rows.map(s => (
                    <TableRow key={s.id}>
                      <TableCell style={{ whiteSpace: "nowrap" }}>
                        {fmtDate(s.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={t(`status.${s.status}`)}
                          style={{
                            backgroundColor: STATUS_COLORS[s.status],
                            color: "#fff"
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        {s.contact
                          ? `${s.contact.name} (${s.contact.number})`
                          : "—"}
                      </TableCell>
                      <TableCell className={classes.mono}>
                        {s.origin || t("s.server")}
                      </TableCell>
                      <TableCell align="center">
                        {s.status === "ok" ? s.flowsStarted : "—"}
                      </TableCell>
                      <TableCell>
                        {s.error && (
                          <Typography variant="body2" color="error">
                            {s.error}
                          </Typography>
                        )}
                        {s.payload && (
                          <div className={classes.payload}>
                            {Object.entries(s.payload)
                              .slice(0, 12)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join("\n")}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </DialogContent>
        )}
        <DialogActions>
          <Button color="primary" onClick={() => setSubs(null)}>
            {i18n.t("integrationsHub.close")}
          </Button>
        </DialogActions>
      </Dialog>
    </MainContainer>
  );
};

export default LeadForms;
