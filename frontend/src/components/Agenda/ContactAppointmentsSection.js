import React, { useCallback, useEffect, useState } from "react";
import { Box, Button, Paper, Typography } from "@material-ui/core";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import AppointmentDialog from "./AppointmentDialog";

const t = (k, o) =>
  i18n.t(`agenda.${k}`, { ...o, interpolation: { escapeValue: false } });

const when = iso => {
  const l = new Date(new Date(iso).getTime() - 3 * 3600e3);
  const p = n => String(n).padStart(2, "0");
  return `${p(l.getUTCDate())}/${p(l.getUTCMonth() + 1)} ${p(l.getUTCHours())}:${p(l.getUTCMinutes())}`;
};

/** Agendamentos do cliente no painel do contato (18/12/2026). */
const ContactAppointmentsSection = ({ contact }) => {
  const [list, setList] = useState(null);
  const [settings, setSettings] = useState(null);
  const [open, setOpen] = useState(false);
  const contactId = contact?.id;

  const load = useCallback(() => {
    if (!contactId) return;
    api
      .get(`/appointments/contact/${contactId}`)
      .then(({ data }) => setList(Array.isArray(data) ? data : []))
      .catch(() => setList([]));
  }, [contactId]);

  useEffect(() => {
    if (contact?.isGroup) return;
    load();
  }, [load, contact]);

  if (!contactId || contact?.isGroup || !list) return null;
  const upcoming = list
    .filter(
      a =>
        ["scheduled", "confirmed"].includes(a.status) &&
        new Date(a.endAt) > new Date()
    )
    .sort((x, y) => new Date(x.startAt) - new Date(y.startAt));

  const newAppt = async () => {
    if (!settings) {
      try {
        const { data } = await api.get("/appointments/settings");
        setSettings(data);
      } catch (e) {
        return;
      }
    }
    setOpen(true);
  };

  return (
    <Paper
      square
      variant="outlined"
      style={{ marginTop: 8, padding: 8 }}
      data-testid="contact-appointments"
    >
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1">{t("contact.title")}</Typography>
        <Button
          size="small"
          color="primary"
          onClick={newAppt}
          data-testid="contact-appt-new"
        >
          {t("contact.new")}
        </Button>
      </Box>
      {!upcoming.length && (
        <Typography variant="caption" color="textSecondary">
          {t("contact.none")}
        </Typography>
      )}
      {upcoming.map(a => (
        <Typography key={a.id} variant="body2" style={{ marginTop: 4 }}>
          {when(a.startAt)} · {a.type?.name}
          {a.car ? ` (${a.car.name})` : ""} · {t(`status.${a.status}`)}
        </Typography>
      ))}
      {settings && (
        <AppointmentDialog
          open={open}
          settings={settings}
          contactId={contactId}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            load();
          }}
        />
      )}
    </Paper>
  );
};

export default ContactAppointmentsSection;
