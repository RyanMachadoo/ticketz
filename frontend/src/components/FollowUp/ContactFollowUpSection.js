import React, { useEffect, useState } from "react";
import { Box, Paper, Switch, Tooltip, Typography } from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

const t = (k, o) =>
  i18n.t(`followUp.contact.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

/**
 * Follow-up da IA no painel do contato (18/12/2026): liga/desliga para este
 * cliente e mostra os últimos contatos que a IA fez sozinha.
 */
const ContactFollowUpSection = ({ contact }) => {
  const [data, setData] = useState(null);
  const contactId = contact?.id;

  useEffect(() => {
    if (!contactId || contact?.isGroup) return;
    let alive = true;
    api
      .get(`/followup/contacts/${contactId}`)
      .then(({ data: d }) => alive && setData(d))
      .catch(() => alive && setData(null));
    return () => {
      alive = false;
    };
  }, [contactId, contact]);

  if (!contactId || contact?.isGroup || !data) return null;

  const toggle = async receive => {
    try {
      await api.put(`/followup/contacts/${contactId}`, { paused: !receive });
      setData({ ...data, followUpPaused: !receive });
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <Paper
      square
      variant="outlined"
      style={{ marginTop: 8, padding: 8 }}
      data-testid="contact-followup"
    >
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1">{t("title")}</Typography>
        <Tooltip title={data.followUpPaused ? t("off") : t("on")}>
          <Switch
            size="small"
            color="primary"
            checked={!data.followUpPaused}
            onChange={e => toggle(e.target.checked)}
            inputProps={{ "data-testid": "contact-followup-switch" }}
          />
        </Tooltip>
      </Box>
      <Typography variant="caption" color="textSecondary" display="block">
        {data.followUpPaused ? t("pausedHint") : t("hint")}
      </Typography>
      {data.last.map(a => (
        <Typography
          key={a.id}
          variant="caption"
          display="block"
          style={{ marginTop: 4 }}
        >
          {new Date(a.createdAt).toLocaleDateString("pt-BR")} ·{" "}
          {i18n.t(`followUp.triggers.${a.trigger}.name`)} ·{" "}
          {a.status === "done"
            ? i18n.t(`followUp.kind.${a.kind}`)
            : i18n.t("followUp.status.nothing")}
        </Typography>
      ))}
    </Paper>
  );
};

export default ContactFollowUpSection;
