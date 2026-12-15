// Cores e formatação dos relatórios de entrega.
export const STATUS_COLORS = {
  read: "#16A34A",
  delivered: "#0EA5E9",
  sent: "#94A3B8",
  failed: "#DC2626",
  pending: "#F59E0B",
  skipped: "#A78BFA"
};

export const fmtDateTime = v =>
  v
    ? new Date(v).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "America/Sao_Paulo"
      })
    : "–";

export const fmtPct = v =>
  v === null || v === undefined ? "–" : `${String(v).replace(".", ",")}%`;

export const fmtDuration = s => {
  if (s === null || s === undefined) return "–";
  if (s < 60) return `${Math.round(s)} s`;
  if (s < 3600) return `${Math.round(s / 60)} min`;
  if (s < 86400) return `${(s / 3600).toFixed(1).replace(".", ",")} h`;
  return `${(s / 86400).toFixed(1).replace(".", ",")} d`;
};

export const fmtNum = v => Number(v || 0).toLocaleString("pt-BR");
