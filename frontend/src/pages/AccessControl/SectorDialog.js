import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField
} from "@material-ui/core";
import Autocomplete from "@material-ui/lab/Autocomplete";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

const t = (k, o) => i18n.t(`access.${k}`, o);
const LINKS = ["userIds", "queueIds", "pipelineIds", "whatsappIds"];

/** Cria ou edita um setor: pessoas, filas, funis e conexões. */
const SectorDialog = ({ sector, options, onClose, onSaved }) => {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(
      sector && {
        name: sector.name || "",
        ...Object.fromEntries(LINKS.map(k => [k, sector[k] || []]))
      }
    );
  }, [sector]);

  if (!sector || !form) return null;

  const save = async () => {
    setSaving(true);
    try {
      if (sector.id) await api.put(`/access/sectors/${sector.id}`, form);
      else await api.post("/access/sectors", form);
      toast.success(t("sectors.saved"));
      onSaved();
    } catch (err) {
      toastError(err);
    }
    setSaving(false);
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle>{t(sector.id ? "sectors.edit" : "sectors.new")}</DialogTitle>
      <DialogContent dividers>
        <TextField
          label={t("sectors.name")}
          placeholder={t("sectors.namePlaceholder")}
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          inputProps={{ maxLength: 60, "data-testid": "sector-name" }}
        />
        {LINKS.map(k => (
          <Autocomplete
            key={k}
            multiple
            disableCloseOnSelect
            options={options[k]}
            getOptionLabel={o => o.name}
            getOptionSelected={(o, v) => o.id === v.id}
            renderOption={o => (
              <span>
                {o.name}
                {o.detail && (
                  <span style={{ opacity: 0.65, marginLeft: 6 }}>
                    {o.detail}
                  </span>
                )}
              </span>
            )}
            value={options[k].filter(o => form[k].includes(o.id))}
            onChange={(_e, v) => setForm({ ...form, [k]: v.map(o => o.id) })}
            noOptionsText={t("sectors.noOptions")}
            renderInput={params => (
              <TextField
                {...params}
                label={t(`sectors.links.${k}`)}
                helperText={t(`sectors.linkHints.${k}`)}
                variant="outlined"
                margin="dense"
                inputProps={{
                  ...params.inputProps,
                  "data-testid": `sector-${k}`
                }}
              />
            )}
          />
        ))}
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
          data-testid="sector-save"
        >
          {t("save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SectorDialog;
