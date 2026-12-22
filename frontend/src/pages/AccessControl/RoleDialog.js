import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { makeStyles, alpha } from "@material-ui/core/styles";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

const t = (k, o) => i18n.t(`access.${k}`, o);
const SCOPES = ["own", "sector", "company"];

const useStyles = makeStyles(theme => ({
  section: { fontWeight: 600, marginTop: theme.spacing(2.5) },
  scopes: {
    display: "grid",
    gap: theme.spacing(1),
    marginTop: theme.spacing(1)
  },
  scope: {
    margin: 0,
    padding: theme.spacing(0.5, 1.5, 0.5, 0.5),
    alignItems: "flex-start",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 8
  },
  scopeOn: {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.06)
  },
  text: { paddingTop: 9, paddingBottom: 6 },
  groups: {
    columnCount: 2,
    columnGap: theme.spacing(4),
    "& > div": { breakInside: "avoid", paddingTop: 1 },
    [theme.breakpoints.down("xs")]: { columnCount: 1 }
  },
  groupTitle: {
    display: "block",
    marginTop: theme.spacing(1.5),
    color: theme.palette.text.secondary,
    fontWeight: 600
  },
  permission: {
    margin: 0,
    width: "100%",
    justifyContent: "space-between",
    borderBottom: `1px solid ${theme.palette.divider}`,
    minHeight: 48
  }
}));

/** Cria ou edita um perfil: de quem ele vê os dados e o que pode fazer. */
const RoleDialog = ({ role, groups, onClose, onSaved }) => {
  const classes = useStyles();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(
      role && {
        name: role.name || "",
        scope: role.scope || "own",
        permissions: role.permissions || []
      }
    );
  }, [role]);

  if (!role || !form) return null;

  const toggle = p =>
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(p)
        ? f.permissions.filter(x => x !== p)
        : [...f.permissions, p]
    }));

  const save = async () => {
    setSaving(true);
    try {
      if (role.id) await api.put(`/access/roles/${role.id}`, form);
      else await api.post("/access/roles", form);
      toast.success(t("roles.saved"));
      onSaved();
    } catch (err) {
      toastError(err);
    }
    setSaving(false);
  };

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>{t(role.id ? "roles.edit" : "roles.new")}</DialogTitle>
      <DialogContent dividers>
        <TextField
          label={t("roles.name")}
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          inputProps={{ maxLength: 40, "data-testid": "role-name" }}
        />

        <Typography className={classes.section}>{t("roles.scope")}</Typography>
        <RadioGroup
          value={form.scope}
          onChange={e => setForm({ ...form, scope: e.target.value })}
          className={classes.scopes}
        >
          {SCOPES.map(s => (
            <FormControlLabel
              key={s}
              value={s}
              className={`${classes.scope} ${form.scope === s ? classes.scopeOn : ""}`}
              control={
                <Radio
                  color="primary"
                  inputProps={{ "data-testid": `scope-${s}` }}
                />
              }
              label={
                <div className={classes.text}>
                  <Typography variant="body2" style={{ fontWeight: 600 }}>
                    {t(`scopes.${s}.label`)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {t(`scopes.${s}.hint`)}
                  </Typography>
                </div>
              }
            />
          ))}
        </RadioGroup>

        <Typography className={classes.section}>
          {t("roles.permissions")}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {t("roles.permissionsHint")}
        </Typography>
        <div className={classes.groups}>
          {groups.map(g => (
            <div key={g.key}>
              <Typography variant="body2" className={classes.groupTitle}>
                {t(`groups.${g.key}`)}
              </Typography>
              {g.permissions.map(p => (
                <FormControlLabel
                  key={p}
                  labelPlacement="start"
                  className={classes.permission}
                  control={
                    <Switch
                      color="primary"
                      checked={form.permissions.includes(p)}
                      onChange={() => toggle(p)}
                      inputProps={{ "data-testid": `perm-${p}` }}
                    />
                  }
                  label={
                    <Typography variant="body2">
                      {t(`permissions.${p.replace(".", "_")}`)}
                    </Typography>
                  }
                />
              ))}
            </div>
          ))}
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          {t("cancel")}
        </Button>
        <Button
          color="primary"
          variant="contained"
          onClick={save}
          disabled={saving || form.name.trim().length < 2}
          data-testid="role-save"
        >
          {t("save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RoleDialog;
