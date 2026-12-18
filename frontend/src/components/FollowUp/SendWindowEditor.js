import React from "react";
import {
  Box,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  Typography
} from "@material-ui/core";
import { i18n } from "../../translate/i18n";

const DAY_ORDER = ["1", "2", "3", "4", "5", "6", "0"];
const HOURS = Array.from({ length: 25 }, (_, h) => h);

export const defaultSendWindow = () => ({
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

/** Dias e horários em que a IA pode mandar mensagens (horário de Brasília). */
/** hideEnabled: sem a chave liga/desliga (ex.: horário de funcionamento da agenda). */
const SendWindowEditor = ({ value, onChange, hideEnabled }) => {
  const base = value && value.days ? value : defaultSendWindow();
  const w = hideEnabled ? { ...base, enabled: true } : base;
  const setDay = (d, range) =>
    onChange({ ...w, days: { ...w.days, [d]: range } });
  return (
    <Box>
      {!hideEnabled && (
        <FormControlLabel
          control={
            <Switch
              color="primary"
              checked={!!w.enabled}
              onChange={e => onChange({ ...w, enabled: e.target.checked })}
            />
          }
          label={i18n.t("followUp.window.enabled")}
        />
      )}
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
                    size="small"
                    checked={!!range}
                    onChange={e => setDay(d, e.target.checked ? [8, 18] : null)}
                  />
                }
                label={i18n.t(`flows.days.${d}`)}
              />
              {range ? (
                <>
                  <Select
                    value={range[0]}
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
  );
};

export default SendWindowEditor;
