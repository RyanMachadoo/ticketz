import React, { useMemo } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import { useTheme } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";

/** Data de hoje (Brasília) no formato YYYY-MM-DD. */
const brtToday = () => new Date(Date.now() - 3 * 3600 * 1000);
const iso = d => d.toISOString().slice(0, 10);

export const PRESETS = [
  "thisMonth",
  "lastMonth",
  "last30",
  "last90",
  "thisYear",
  "custom"
];

/** Período de um atalho: { from, to } em YYYY-MM-DD (Brasília). */
export const presetRange = key => {
  const t = brtToday();
  const y = t.getUTCFullYear();
  const m = t.getUTCMonth();
  const day = n => new Date(t.getTime() - n * 24 * 3600 * 1000);
  switch (key) {
    case "lastMonth":
      return {
        from: iso(new Date(Date.UTC(y, m - 1, 1))),
        to: iso(new Date(Date.UTC(y, m, 0)))
      };
    case "last30":
      return { from: iso(day(29)), to: iso(t) };
    case "last90":
      return { from: iso(day(89)), to: iso(t) };
    case "thisYear":
      return { from: `${y}-01-01`, to: iso(t) };
    case "thisMonth":
    default:
      return { from: iso(new Date(Date.UTC(y, m, 1))), to: iso(t) };
  }
};

/** Seletor de período: atalhos + datas livres em "Personalizado". */
export const PeriodFilter = ({ value, onChange }) => (
  <>
    <FormControl variant="outlined" size="small" style={{ minWidth: 170 }}>
      <InputLabel>{i18n.t("metrics.filters.period")}</InputLabel>
      <Select
        value={value.preset}
        label={i18n.t("metrics.filters.period")}
        onChange={e => {
          const preset = e.target.value;
          onChange(
            preset === "custom"
              ? { ...value, preset }
              : { preset, ...presetRange(preset) }
          );
        }}
      >
        {PRESETS.map(p => (
          <MenuItem key={p} value={p}>
            {i18n.t(`metrics.presets.${p}`)}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
    {value.preset === "custom" && (
      <>
        <TextField
          type="date"
          size="small"
          variant="outlined"
          label={i18n.t("metrics.filters.from")}
          InputLabelProps={{ shrink: true }}
          value={value.from}
          inputProps={{ "data-testid": "metrics-from" }}
          onChange={e => onChange({ ...value, from: e.target.value })}
        />
        <TextField
          type="date"
          size="small"
          variant="outlined"
          label={i18n.t("metrics.filters.to")}
          InputLabelProps={{ shrink: true }}
          value={value.to}
          inputProps={{ "data-testid": "metrics-to" }}
          onChange={e => onChange({ ...value, to: e.target.value })}
        />
      </>
    )}
  </>
);

/** Número em destaque (cartão). */
export const StatTile = ({ label, value, hint, help }) => (
  <Paper variant="outlined" style={{ padding: "10px 14px", minWidth: 0 }}>
    <Tooltip title={help || ""} placement="top">
      <Typography variant="caption" color="textSecondary" display="block">
        {label}
      </Typography>
    </Tooltip>
    <Typography variant="h5" style={{ fontWeight: 600, lineHeight: 1.3 }}>
      {value === null || value === undefined || value === "" ? "–" : value}
    </Typography>
    {hint ? (
      <Typography variant="caption" color="textSecondary" display="block">
        {hint}
      </Typography>
    ) : null}
  </Paper>
);

export const TilesRow = ({ children }) => (
  <Box
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
      gap: 8,
      marginBottom: 12
    }}
  >
    {children}
  </Box>
);

/**
 * Barra horizontal simples (uma série, um tom). O número fica ao lado em cor
 * de texto; a barra só mostra a proporção.
 */
export const InlineBar = ({ value, max, title }) => {
  const theme = useTheme();
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <Tooltip title={title || ""} placement="top">
      <div
        style={{
          height: 10,
          width: "100%",
          minWidth: 80,
          background: theme.palette.type === "dark" ? "#333" : "#ECEFF1",
          borderRadius: 4
        }}
      >
        <div
          style={{
            height: 10,
            width: `${pct}%`,
            minWidth: value > 0 ? 3 : 0,
            background: theme.palette.primary.main,
            borderRadius: 4
          }}
        />
      </div>
    </Tooltip>
  );
};

export const Section = ({ title, subtitle, actions, children }) => (
  <Paper variant="outlined" style={{ padding: 12, marginBottom: 12 }}>
    <Box style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
        {title}
      </Typography>
      <Box style={{ flex: 1 }} />
      {actions}
    </Box>
    {subtitle && (
      <Typography variant="caption" color="textSecondary" display="block">
        {subtitle}
      </Typography>
    )}
    <Box mt={1}>{children}</Box>
  </Paper>
);

export const pct = v =>
  v === null || v === undefined
    ? "–"
    : `${Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

export const days = v =>
  v === null || v === undefined
    ? "–"
    : `${Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${i18n.t(
        "metrics.units.days"
      )}`;

export const minutes = v => {
  if (v === null || v === undefined) return "–";
  if (v >= 60 * 24)
    return `${(v / 60 / 24).toLocaleString("pt-BR", {
      maximumFractionDigits: 1
    })} ${i18n.t("metrics.units.days")}`;
  if (v >= 60)
    return `${(v / 60).toLocaleString("pt-BR", {
      maximumFractionDigits: 1
    })} h`;
  return `${Number(v).toLocaleString("pt-BR", {
    maximumFractionDigits: 1
  })} min`;
};

export const int = v => Number(v || 0).toLocaleString("pt-BR");

/** Filtro de período inicial (mês atual). */
export const usePeriodDefault = () =>
  useMemo(() => ({ preset: "thisMonth", ...presetRange("thisMonth") }), []);
