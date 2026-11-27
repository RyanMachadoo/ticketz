import React, { useEffect, useState } from "react";
import { Box, Paper, Switch, Tooltip, Typography } from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

// React já escapa o texto; sem escape do i18next (datas com "/" viravam &#x2F;)
const t = (k, o) =>
  i18n.t(`contents.preferences.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

/**
 * Preferências de conteúdo do contato (fase 5): uma chave por categoria.
 * Ligada = recebe. O cliente sai sozinho respondendo SAIR; o atendente pode
 * ajustar aqui (ex.: pedido por telefone).
 */
const ContactContentPreferences = ({ contact }) => {
  const [prefs, setPrefs] = useState(null);
  const contactId = contact?.id;

  useEffect(() => {
    if (!contactId || contact?.isGroup) return;
    let alive = true;
    api
      .get(`/crm/contacts/${contactId}/content-preferences`)
      .then(({ data }) => alive && setPrefs(data))
      .catch(() => alive && setPrefs([]));
    return () => {
      alive = false;
    };
  }, [contactId, contact]);

  if (!contactId || contact?.isGroup || !prefs || !prefs.length) return null;

  const toggle = async (p, receive) => {
    try {
      const { data } = await api.put(
        `/crm/contacts/${contactId}/content-preferences`,
        {
          categoryId: p.categoryId,
          optedOut: !receive
        }
      );
      setPrefs(data);
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <Paper
      square
      variant="outlined"
      style={{ marginTop: 8, padding: 8 }}
      data-testid="contact-content-prefs"
    >
      <Typography variant="subtitle1">{t("title")}</Typography>
      <Typography variant="caption" color="textSecondary" display="block">
        {t("hint")}
      </Typography>
      {prefs.map(p => (
        <Box
          key={p.categoryId}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <Box>
            <Typography variant="body2">{p.name}</Typography>
            {p.optedOut && (
              <Typography variant="caption" style={{ color: "#B71C1C" }}>
                {t(`source_${p.source || "user"}`)}
                {p.since
                  ? ` · ${new Date(p.since).toLocaleDateString("pt-BR")}`
                  : ""}
              </Typography>
            )}
          </Box>
          <Tooltip title={p.optedOut ? t("off") : t("on")}>
            <Switch
              size="small"
              color="primary"
              checked={!p.optedOut}
              onChange={e => toggle(p, e.target.checked)}
              inputProps={{ "data-testid": `pref-${p.categoryId}` }}
            />
          </Tooltip>
        </Box>
      ))}
    </Paper>
  );
};

export default ContactContentPreferences;
