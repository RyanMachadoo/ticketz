import React, { useEffect, useState } from "react";
import TextField from "@material-ui/core/TextField";
import Autocomplete from "@material-ui/lab/Autocomplete";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";

/**
 * Conexão oficial: templates que os atendentes podem enviar pela conversa
 * quando a janela de 24h fechou (22/12/2026). Vazio = só o admin envia.
 */
const keyOf = t => `${t.name}|${t.language}`;

const AttendantTemplatesField = ({ whatsAppId, value, onChange }) => {
  const [options, setOptions] = useState([]);
  const [state, setState] = useState("loading");
  const selected = Array.isArray(value) ? value : [];

  useEffect(() => {
    let alive = true;
    api
      .get(`/wa-api/${whatsAppId}/templates?onlyApproved=1`)
      .then(({ data }) => {
        if (!alive) return;
        setOptions(data.filter(t => t.attendant));
        setState("ok");
      })
      .catch(() => alive && setState("error"));
    return () => {
      alive = false;
    };
  }, [whatsAppId]);

  // Um template já liberado que saiu da Meta continua visível, para remover.
  const all = [
    ...options,
    ...selected.filter(s => !options.some(o => keyOf(o) === keyOf(s)))
  ];

  return (
    <Autocomplete
      multiple
      disableCloseOnSelect
      size="small"
      loading={state === "loading"}
      options={all}
      value={all.filter(o => selected.some(s => keyOf(s) === keyOf(o)))}
      getOptionLabel={o => `${o.name} (${o.language})`}
      getOptionSelected={(o, v) => keyOf(o) === keyOf(v)}
      noOptionsText={i18n.t("whatsappModal.form.attendantTemplatesNone")}
      onChange={(e, v) =>
        onChange(v.map(({ name, language }) => ({ name, language })))
      }
      renderInput={params => (
        <TextField
          {...params}
          variant="outlined"
          margin="dense"
          label={i18n.t("whatsappModal.form.attendantTemplates")}
          helperText={i18n.t(
            state === "error"
              ? "whatsappModal.form.attendantTemplatesError"
              : "whatsappModal.form.attendantTemplatesHelper"
          )}
          inputProps={{
            ...params.inputProps,
            "data-testid": "attendant-templates"
          }}
        />
      )}
    />
  );
};

export default AttendantTemplatesField;
