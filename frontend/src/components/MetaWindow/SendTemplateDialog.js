import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { makeStyles, alpha } from "@material-ui/core/styles";
import Button from "@material-ui/core/Button";
import Chip from "@material-ui/core/Chip";
import CircularProgress from "@material-ui/core/CircularProgress";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import MenuItem from "@material-ui/core/MenuItem";
import TextField from "@material-ui/core/TextField";
import Typography from "@material-ui/core/Typography";
import AttachFileIcon from "@material-ui/icons/AttachFile";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

/**
 * Enviar template da Meta de dentro da conversa, com a janela de 24h fechada
 * (22/12/2026). O servidor decide quais templates o usuário pode usar.
 */

const ACCEPT = {
  IMAGE: "image/jpeg,image/png",
  VIDEO: "video/mp4,video/3gpp",
  DOCUMENT: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
};

// O React já escapa o texto; sem isto "/" e apóstrofo viram código HTML.
const RAW = { interpolation: { escapeValue: false } };

const useStyles = makeStyles(theme => ({
  content: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
    minHeight: 160
  },
  center: { margin: "auto", textAlign: "center" },
  nameChip: { marginTop: 6 },
  preview: {
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    fontSize: 14,
    lineHeight: 1.45,
    padding: theme.spacing(1.25, 1.5),
    borderRadius: 10,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: alpha(theme.palette.success.main, 0.08),
    "& b": { display: "block", marginBottom: 4 },
    "& small": {
      display: "block",
      marginTop: 6,
      color: theme.palette.text.secondary
    }
  },
  buttons: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 },
  file: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
    minWidth: 0,
    "& span:last-child": { overflowWrap: "anywhere" }
  }
}));

const firstNameOf = contact => {
  const name = String(contact?.name || "").trim();
  return /^\+?[\d\s()-]*$/.test(name) ? "" : name.split(/\s+/)[0];
};

const SendTemplateDialog = ({ ticket, onClose }) => {
  const classes = useStyles();
  const [templates, setTemplates] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState("");
  const [values, setValues] = useState({});
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .get(`/tickets/${ticket.id}/templates`)
      .then(({ data }) => {
        if (!alive) return;
        setTemplates(data);
        if (data.length === 1) setSelected("0");
      })
      .catch(err => {
        if (!alive) return;
        const code = err.response?.data?.error;
        setError(
          i18n.exists(`backendErrors.${code}`)
            ? i18n.t(`backendErrors.${code}`)
            : i18n.t("metaWindow.dialog.loadError")
        );
      });
    return () => {
      alive = false;
    };
  }, [ticket.id]);

  const tpl = selected === "" ? null : templates?.[Number(selected)];
  const firstName = useMemo(
    () => firstNameOf(ticket.contact),
    [ticket.contact]
  );

  const choose = v => {
    setSelected(v);
    setValues({});
    setFile(null);
  };

  const fill = (text, part) =>
    String(text || "").replace(
      /{{\s*(\w+)\s*}}/g,
      (m, name) => values[`${part}:${name}`]?.trim() || m
    );

  const labelOf = f =>
    f.part === "button"
      ? i18n.t("metaWindow.dialog.buttonField", { name: f.label, ...RAW })
      : i18n.t(
          f.part === "header"
            ? "metaWindow.dialog.headerField"
            : "metaWindow.dialog.field",
          { name: f.name }
        );

  const ready =
    !!tpl &&
    tpl.fields.every(f => values[f.key]?.trim()) &&
    (!tpl.media || !!file);

  const send = async () => {
    setSending(true);
    try {
      const form = new FormData();
      form.append("name", tpl.name);
      form.append("language", tpl.language);
      form.append("values", JSON.stringify(values));
      if (file) form.append("media", file);
      await api.post(`/tickets/${ticket.id}/template`, form);
      toast.success(i18n.t("metaWindow.dialog.sent"));
      onClose();
    } catch (err) {
      toastError(err);
      setSending(false);
    }
  };

  const body = () => {
    if (error) {
      return <Typography className={classes.center}>{error}</Typography>;
    }
    if (!templates) {
      return (
        <div className={classes.center}>
          <CircularProgress size={28} />
        </div>
      );
    }
    if (!templates.length) {
      return (
        <Typography className={classes.center} data-testid="template-empty">
          {i18n.t("metaWindow.dialog.empty")}
        </Typography>
      );
    }
    return (
      <>
        <TextField
          select
          fullWidth
          size="small"
          variant="outlined"
          label={i18n.t("metaWindow.dialog.template")}
          value={selected}
          onChange={e => choose(e.target.value)}
          inputProps={{ "data-testid": "template-select" }}
        >
          {templates.map((t, i) => (
            <MenuItem key={`${t.name}|${t.language}`} value={String(i)}>
              {t.name} · {i18n.t(`metaWindow.category.${t.category}`)}
            </MenuItem>
          ))}
        </TextField>
        {tpl?.media && (
          <div className={classes.file}>
            <Button
              component="label"
              variant="outlined"
              startIcon={<AttachFileIcon />}
            >
              {i18n.t(`metaWindow.dialog.attach.${tpl.media}`)}
              <input
                hidden
                type="file"
                accept={ACCEPT[tpl.media]}
                data-testid="template-file"
                onChange={e => setFile(e.target.files[0] || null)}
              />
            </Button>
            <span>{file?.name}</span>
          </div>
        )}
        {tpl?.fields.map(f => (
          <div key={f.key}>
            <TextField
              fullWidth
              size="small"
              variant="outlined"
              label={labelOf(f)}
              value={values[f.key] || ""}
              helperText={
                f.example
                  ? i18n.t("metaWindow.dialog.example", {
                      value: f.example,
                      ...RAW
                    })
                  : undefined
              }
              inputProps={{ "data-testid": `template-field-${f.key}` }}
              onChange={e =>
                setValues(prev => ({ ...prev, [f.key]: e.target.value }))
              }
            />
            {firstName && f.part !== "button" && !values[f.key] && (
              <Chip
                size="small"
                clickable
                variant="outlined"
                className={classes.nameChip}
                label={i18n.t("metaWindow.dialog.useName", {
                  name: firstName,
                  ...RAW
                })}
                onClick={() =>
                  setValues(prev => ({ ...prev, [f.key]: firstName }))
                }
              />
            )}
          </div>
        ))}
        {tpl && (
          <div className={classes.preview} data-testid="template-preview">
            {tpl.header && <b>{fill(tpl.header, "header")}</b>}
            {fill(tpl.body, "body")}
            {tpl.footer && <small>{tpl.footer}</small>}
            {tpl.buttons.length > 0 && (
              <div className={classes.buttons}>
                {tpl.buttons.map(b => (
                  <Chip key={b} size="small" variant="outlined" label={b} />
                ))}
              </div>
            )}
          </div>
        )}
        {tpl && (
          <Typography variant="caption" color="textSecondary">
            {i18n.t("metaWindow.dialog.cost")}
          </Typography>
        )}
      </>
    );
  };

  return (
    <Dialog
      open
      onClose={sending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>{i18n.t("metaWindow.sendTemplate")}</DialogTitle>
      <DialogContent dividers className={classes.content}>
        {body()}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={sending}>
          {i18n.t("metaWindow.dialog.cancel")}
        </Button>
        <Button
          variant="contained"
          color="primary"
          disabled={!ready || sending}
          onClick={send}
          data-testid="template-send"
        >
          {i18n.t("metaWindow.dialog.send")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SendTemplateDialog;
