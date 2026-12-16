import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography
} from "@material-ui/core";
import { i18n } from "../../translate/i18n";

const DAY_ORDER = ["1", "2", "3", "4", "5", "6", "0"];
const HOURS = Array.from({ length: 25 }, (_, h) => h);

const defaultWindow = () => ({
  enabled: true,
  days: {
    0: null,
    1: [8, 18],
    2: [8, 18],
    3: [8, 18],
    4: [8, 18],
    5: [8, 18],
    6: [8, 12]
  }
});

/** Nome, descrição, conexão de envio e horário permitido para mensagens. */
const FlowSettingsDialog = ({
  open,
  flow,
  whatsapps,
  onClose,
  onSave,
  readOnly
}) => {
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (open && flow) {
      setForm({
        name: flow.name || "",
        description: flow.description || "",
        whatsappId: flow.whatsappId || "",
        sendWindow:
          flow.sendWindow && flow.sendWindow.days
            ? JSON.parse(JSON.stringify(flow.sendWindow))
            : defaultWindow(),
        stopRules: {
          dealWon: !!flow.stopRules?.dealWon,
          dealLost: !!flow.stopRules?.dealLost,
          events: (flow.stopRules?.events || []).join(", ")
        }
      });
    }
  }, [open, flow]);

  if (!form) return null;
  const w = form.sendWindow;
  const setDay = (d, value) =>
    setForm({ ...form, sendWindow: { ...w, days: { ...w.days, [d]: value } } });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{i18n.t("flows.settings.title")}</DialogTitle>
      <DialogContent>
        <TextField
          label={i18n.t("flows.fields.name")}
          value={form.name}
          disabled={readOnly}
          onChange={e => setForm({ ...form, name: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
        />
        <TextField
          label={i18n.t("flows.fields.description")}
          value={form.description}
          disabled={readOnly}
          onChange={e => setForm({ ...form, description: e.target.value })}
          variant="outlined"
          margin="dense"
          fullWidth
          multiline
          minRows={2}
        />
        <FormControl
          variant="outlined"
          margin="dense"
          fullWidth
          disabled={readOnly}
        >
          <InputLabel>{i18n.t("flows.settings.connection")}</InputLabel>
          <Select
            value={form.whatsappId}
            label={i18n.t("flows.settings.connection")}
            onChange={e => setForm({ ...form, whatsappId: e.target.value })}
          >
            <MenuItem value="">
              <em>{i18n.t("flows.settings.connectionAuto")}</em>
            </MenuItem>
            {(whatsapps || []).map(wa => (
              <MenuItem key={wa.id} value={wa.id}>
                {wa.name}
                {wa.channel === "whatsapp_oficial"
                  ? ` (${i18n.t("flows.settings.official")})`
                  : ""}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Typography variant="caption" color="textSecondary">
          {i18n.t("flows.settings.connectionHint")}
        </Typography>

        <Box mt={2}>
          <FormControlLabel
            control={
              <Switch
                color="primary"
                checked={!!w.enabled}
                disabled={readOnly}
                onChange={e =>
                  setForm({
                    ...form,
                    sendWindow: { ...w, enabled: e.target.checked }
                  })
                }
              />
            }
            label={i18n.t("flows.settings.windowEnabled")}
          />
          <Typography variant="caption" color="textSecondary" display="block">
            {i18n.t("flows.settings.windowHint")}
          </Typography>
          {w.enabled &&
            DAY_ORDER.map(d => {
              const range = w.days?.[d];
              return (
                <Box
                  key={d}
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <FormControlLabel
                    style={{ width: 150 }}
                    control={
                      <Checkbox
                        color="primary"
                        checked={!!range}
                        disabled={readOnly}
                        onChange={e =>
                          setDay(d, e.target.checked ? [8, 18] : null)
                        }
                      />
                    }
                    label={i18n.t(`flows.days.${d}`)}
                  />
                  {range ? (
                    <>
                      <Select
                        value={range[0]}
                        disabled={readOnly}
                        onChange={e =>
                          setDay(d, [
                            Number(e.target.value),
                            Math.max(range[1], Number(e.target.value) + 1)
                          ])
                        }
                      >
                        {HOURS.slice(0, 24).map(h => (
                          <MenuItem key={h} value={h}>{`${h}h`}</MenuItem>
                        ))}
                      </Select>
                      <Typography variant="body2">
                        {i18n.t("flows.settings.until")}
                      </Typography>
                      <Select
                        value={range[1]}
                        disabled={readOnly}
                        onChange={e =>
                          setDay(d, [range[0], Number(e.target.value)])
                        }
                      >
                        {HOURS.filter(h => h > range[0]).map(h => (
                          <MenuItem key={h} value={h}>{`${h}h`}</MenuItem>
                        ))}
                      </Select>
                    </>
                  ) : (
                    <Typography variant="body2" color="textSecondary">
                      {i18n.t("flows.settings.noSend")}
                    </Typography>
                  )}
                </Box>
              );
            })}
        </Box>

        <Box mt={2} data-testid="flow-stop-rules">
          <Typography variant="subtitle2">
            {i18n.t("flows.settings.stopTitle")}
          </Typography>
          <Typography variant="caption" color="textSecondary" display="block">
            {i18n.t("flows.settings.stopHint")}
          </Typography>
          <FormControlLabel
            control={
              <Checkbox
                color="primary"
                checked={!!form.stopRules.dealWon}
                disabled={readOnly}
                onChange={e =>
                  setForm({
                    ...form,
                    stopRules: { ...form.stopRules, dealWon: e.target.checked }
                  })
                }
              />
            }
            label={i18n.t("flows.settings.stopDealWon")}
          />
          <FormControlLabel
            control={
              <Checkbox
                color="primary"
                checked={!!form.stopRules.dealLost}
                disabled={readOnly}
                onChange={e =>
                  setForm({
                    ...form,
                    stopRules: { ...form.stopRules, dealLost: e.target.checked }
                  })
                }
              />
            }
            label={i18n.t("flows.settings.stopDealLost")}
          />
          <TextField
            label={i18n.t("flows.settings.stopEvents")}
            value={form.stopRules.events}
            disabled={readOnly}
            placeholder="venda_faturada, venda_entregue"
            onChange={e =>
              setForm({
                ...form,
                stopRules: { ...form.stopRules, events: e.target.value }
              })
            }
            variant="outlined"
            margin="dense"
            fullWidth
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{i18n.t("flows.buttons.cancel")}</Button>
        {!readOnly && (
          <Button
            color="primary"
            variant="contained"
            disabled={!form.name.trim()}
            onClick={() => onSave(form)}
          >
            {i18n.t("flows.buttons.save")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default FlowSettingsDialog;
