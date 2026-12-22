import React, { useCallback, useContext, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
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
  Tooltip,
  Typography
} from "@material-ui/core";
import EditIcon from "@material-ui/icons/Edit";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import CodeIcon from "@material-ui/icons/Code";
import ListAltIcon from "@material-ui/icons/ListAlt";
import FileCopyOutlinedIcon from "@material-ui/icons/FileCopyOutlined";
import WarningIcon from "@material-ui/icons/WarningRounded";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import IntegrationsNav from "../../components/IntegrationsNav";
import LeadFormEditor from "../../components/LeadFormEditor";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";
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
  steps: {
    margin: theme.spacing(1.5, 0, 0),
    paddingLeft: theme.spacing(2.5),
    fontSize: 14,
    lineHeight: 1.7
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

const LeadForms = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const allowed = can(user, "integrations.manage");
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null);
  const [install, setInstall] = useState(null);
  const [subs, setSubs] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const base = getBackendURL().replace(/\/$/, "");
  const formUrl = f => `${base}/public/forms/${f.publicKey}`;
  const scriptTag = f => `<script src="${formUrl(f)}/embed.js"></script>`;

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

  const flowCell = f => {
    const id = f.config?.flowId;
    const active = f.flows.find(x => x.id === id) || f.flows[0];
    if (active) {
      return (
        <Chip
          size="small"
          label={active.name}
          clickable
          onClick={() => history.push(`/flows/${active.id}`)}
          style={{ backgroundColor: "#DCFCE7", color: "#166534" }}
        />
      );
    }
    return (
      <Tooltip title={t("noFlowHint")}>
        <span className={classes.warn} data-testid="form-no-flow">
          <WarningIcon />
          {id ? t("flowNotActive") : t("noFlow")}
        </span>
      </Tooltip>
    );
  };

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

      <LeadFormEditor
        open={!!edit}
        form={edit?.form || null}
        onClose={() => setEdit(null)}
        onSaved={(data, isNew) => {
          setEdit(null);
          load();
          if (isNew) setInstall(data);
        }}
      />

      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            onClick={() => setEdit({ form: null })}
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
              <TableCell>{t("col.flow")}</TableCell>
              <TableCell align="center">{t("col.count")}</TableCell>
              <TableCell>{t("col.last")}</TableCell>
              <TableCell align="center">{t("col.active")}</TableCell>
              <TableCell align="right">{t("col.actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRowSkeleton columns={6} />
            ) : forms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography color="textSecondary" style={{ padding: 16 }}>
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              forms.map(f => (
                <TableRow key={f.id} data-testid={`form-row-${f.id}`}>
                  <TableCell>
                    <div style={{ fontWeight: 600 }}>{f.name}</div>
                    <div className={classes.mono} style={{ color: "#6B7280" }}>
                      {(f.config?.fields || []).map(x => x.label).join(" · ")}
                    </div>
                  </TableCell>
                  <TableCell>{flowCell(f)}</TableCell>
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
                        onClick={() => setInstall(f)}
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
                        onClick={() => setEdit({ form: f })}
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

      {/* Como instalar: script de 1 linha */}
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
            <Typography variant="body2" style={{ marginBottom: 8 }}>
              {t("installStep1")}
            </Typography>
            <CopyBlock
              text={scriptTag(install)}
              classes={classes}
              testid="form-snippet"
            />
            <ol className={classes.steps}>
              <li>{t("installStep2")}</li>
              <li>
                {install.allowedOrigins?.length
                  ? t("installSites", {
                      sites: install.allowedOrigins.join(", ")
                    })
                  : t("installAnySite")}
              </li>
              <li>
                {install.flows?.length
                  ? t("installFlowOk", { flow: install.flows[0].name })
                  : t("installFlowMissing")}
              </li>
            </ol>
            <Accordion variant="outlined" style={{ marginTop: 12 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="body2" style={{ fontWeight: 600 }}>
                  {t("advanced")}
                </Typography>
              </AccordionSummary>
              <AccordionDetails style={{ display: "block" }}>
                <Typography variant="body2" color="textSecondary">
                  {t("serverHint")}
                </Typography>
                <div className={classes.urlBox} data-testid="form-url">
                  {formUrl(install)}
                </div>
                <Typography variant="body2" color="textSecondary">
                  {t("eventInfo", { event: install.eventKey })}
                </Typography>
                <Button
                  size="small"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    const f = install;
                    setInstall(null);
                    setConfirm({ type: "key", form: f });
                  }}
                >
                  {t("newKey")}
                </Button>
              </AccordionDetails>
            </Accordion>
          </DialogContent>
        )}
        <DialogActions>
          <Button
            color="primary"
            variant="contained"
            onClick={() => setInstall(null)}
          >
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
