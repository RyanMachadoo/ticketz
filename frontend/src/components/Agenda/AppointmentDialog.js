import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { ContactSelect } from "../ContactSelect";
import { i18n } from "../../translate/i18n";

const t = (k, o) =>
  i18n.t(`agenda.${k}`, { ...o, interpolation: { escapeValue: false } });

const todayLocal = () =>
  new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);

/**
 * Novo agendamento ou remarcação (18/12/2026): escolhe o tipo, o cliente, o
 * dia e um dos horários LIVRES (apoio/carro ou consultor da oficina).
 */
const AppointmentDialog = ({
  open,
  onClose,
  onSaved,
  settings,
  appointment,
  contactId: fixedContact
}) => {
  const reschedule = !!appointment;
  const [form, setForm] = useState(null);
  const [slots, setSlots] = useState(null);
  const [loading, setLoading] = useState(false);
  const [slotError, setSlotError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const firstType = (settings?.types || []).find(x => x.isActive);
    setForm({
      typeId: appointment?.type?.id || firstType?.id || "",
      contactId: fixedContact || appointment?.contact?.id || null,
      date: appointment
        ? new Date(new Date(appointment.startAt).getTime() - 3 * 3600e3)
            .toISOString()
            .slice(0, 10)
        : todayLocal(),
      resourceId: appointment?.car?.id || "",
      start: null,
      consultantId: "",
      vehicle: appointment?.vehicle || "",
      notes: appointment?.notes || ""
    });
    setSlots(null);
  }, [open, appointment, settings, fixedContact]);

  const type = (settings?.types || []).find(x => x.id === Number(form?.typeId));

  useEffect(() => {
    if (!open || !form?.typeId || !form?.date) return;
    let alive = true;
    setLoading(true);
    setSlotError("");
    api
      .get("/appointments/availability", {
        params: {
          typeId: form.typeId,
          date: form.date,
          resourceId: form.resourceId || undefined,
          excludeId: appointment?.id
        }
      })
      .then(({ data }) => alive && setSlots(data))
      .catch(err => {
        if (!alive) return;
        setSlots([]);
        setSlotError(err?.response?.data?.error || t("slotsError"));
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, form?.typeId, form?.date, form?.resourceId]);

  if (!form) return null;
  const set = patch => setForm(f => ({ ...f, ...patch }));
  const chosen = (slots || []).find(s => s.start === form.start);

  const save = async () => {
    if (!form.start) return toast.error(t("pickTime"));
    if (!reschedule && !form.contactId) return toast.error(t("pickClient"));
    setSaving(true);
    try {
      const body = {
        start: `${form.date} ${chosen?.time}`,
        resourceId: form.resourceId || undefined,
        consultantId: form.consultantId || undefined,
        vehicle: form.vehicle,
        notes: form.notes
      };
      const { data } = reschedule
        ? await api.put(`/appointments/${appointment.id}`, body)
        : await api.post("/appointments", {
            ...body,
            typeId: form.typeId,
            contactId: form.contactId
          });
      toast.success(reschedule ? t("rescheduled") : t("booked"));
      onSaved(data);
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {reschedule ? t("rescheduleTitle") : t("newTitle")}
      </DialogTitle>
      <DialogContent dividers data-testid="appointment-dialog">
        <FormControl
          variant="outlined"
          margin="dense"
          fullWidth
          disabled={reschedule}
        >
          <InputLabel>{t("f.type")}</InputLabel>
          <Select
            value={form.typeId}
            label={t("f.type")}
            onChange={e =>
              set({ typeId: e.target.value, start: null, resourceId: "" })
            }
            data-testid="appt-type"
          >
            {(settings?.types || [])
              .filter(x => x.isActive || x.id === Number(form.typeId))
              .map(x => (
                <MenuItem key={x.id} value={x.id}>
                  {x.name} ({x.durationMinutes} min)
                </MenuItem>
              ))}
          </Select>
        </FormControl>
        {!reschedule && !fixedContact && (
          <ContactSelect
            label={t("f.client")}
            margin="dense"
            onSelected={id => set({ contactId: id })}
          />
        )}
        {reschedule && (
          <Typography variant="body2" style={{ margin: "8px 0" }}>
            {appointment.contact?.name} · {appointment.type?.name}
          </Typography>
        )}
        <Box display="flex" style={{ gap: 12 }}>
          <TextField
            type="date"
            label={t("f.date")}
            value={form.date}
            onChange={e => set({ date: e.target.value, start: null })}
            variant="outlined"
            margin="dense"
            InputLabelProps={{ shrink: true }}
            inputProps={{ "data-testid": "appt-date" }}
            style={{ flex: 1 }}
          />
          {type?.usesCars && (
            <FormControl variant="outlined" margin="dense" style={{ flex: 1 }}>
              <InputLabel shrink>{t("f.car")}</InputLabel>
              <Select
                value={form.resourceId}
                label={t("f.car")}
                notched
                displayEmpty
                onChange={e => set({ resourceId: e.target.value, start: null })}
                renderValue={v =>
                  v
                    ? (settings.cars.find(c => c.id === v) || {}).name
                    : t("f.anyCar")
                }
                data-testid="appt-car"
              >
                <MenuItem value="">
                  <em>{t("f.anyCar")}</em>
                </MenuItem>
                {settings.cars
                  .filter(c => c.isActive)
                  .map(c => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name}
                      {c.plate ? ` · ${c.plate}` : ""}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          )}
        </Box>
        <Typography variant="subtitle2" style={{ marginTop: 8 }}>
          {t("freeTimes")}
        </Typography>
        <Box minHeight={48} data-testid="appt-slots">
          {loading && <CircularProgress size={20} />}
          {!loading && slotError && (
            <Typography variant="body2" style={{ color: "#C62828" }}>
              {slotError}
            </Typography>
          )}
          {!loading && !slotError && slots && !slots.length && (
            <Typography variant="body2" color="textSecondary">
              {t("noSlots")}
            </Typography>
          )}
          {!loading &&
            (slots || []).map(s => (
              <Chip
                key={s.start}
                label={s.time}
                clickable
                color={form.start === s.start ? "primary" : "default"}
                onClick={() => set({ start: s.start, consultantId: "" })}
                style={{ margin: 3 }}
                data-testid={`appt-slot-${s.time}`}
              />
            ))}
        </Box>
        {chosen && (chosen.consultants || []).length > 1 && (
          <FormControl variant="outlined" margin="dense" fullWidth>
            <InputLabel>{t("f.consultant")}</InputLabel>
            <Select
              value={form.consultantId}
              label={t("f.consultant")}
              onChange={e => set({ consultantId: e.target.value })}
            >
              <MenuItem value="">
                <em>{t("f.anyConsultant")}</em>
              </MenuItem>
              {chosen.consultants.map(c => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        <TextField
          label={
            type?.key === "trade_in" || type?.key === "service"
              ? t("f.vehicleOwn")
              : t("f.vehicle")
          }
          value={form.vehicle}
          onChange={e => set({ vehicle: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
        />
        <TextField
          label={t("f.notes")}
          value={form.notes}
          onChange={e => set({ notes: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          multiline
          minRows={2}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("cancel")}</Button>
        <Button
          color="primary"
          variant="contained"
          disabled={saving || !form.start}
          onClick={save}
          data-testid="appt-save"
        >
          {reschedule ? t("reschedule") : t("book")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AppointmentDialog;
