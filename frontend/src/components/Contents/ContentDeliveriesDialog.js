import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

// React já escapa o texto; sem escape do i18next (datas com "/" viravam &#x2F;)
const t = (k, o) =>
  i18n.t(`contents.deliveries.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });
// agenda em horário de Brasília
const fmt = v =>
  v
    ? new Date(v).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
    : "–";
const COLORS = {
  sent: "#2E7D32",
  pending: "#1565C0",
  sending: "#1565C0",
  failed: "#C62828",
  skipped_optout: "#6D4C41",
  skipped_limit: "#EF6C00",
  skipped_invalid: "#757575"
};

export const Stat = ({ label, value }) => (
  <Box
    style={{
      border: "1px solid #E0E0E0",
      borderRadius: 6,
      padding: "6px 10px"
    }}
  >
    <Typography variant="caption" color="textSecondary" display="block">
      {label}
    </Typography>
    <Typography variant="h6" style={{ lineHeight: 1.2 }}>
      {Number(value || 0).toLocaleString("pt-BR")}
    </Typography>
  </Box>
);

/** Números e lista de envios de um conteúdo. */
const ContentDeliveriesDialog = ({ content, onClose }) => {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    deliveries: [],
    count: 0,
    hasMore: false
  });
  const id = content?.id;

  useEffect(() => {
    setPage(1);
  }, [id]);

  useEffect(() => {
    if (!id) return;
    api
      .get(`/contents/${id}/deliveries`, { params: { page } })
      .then(({ data: d }) =>
        setData(prev =>
          page === 1
            ? d
            : { ...d, deliveries: [...prev.deliveries, ...d.deliveries] }
        )
      )
      .catch(toastError);
  }, [id, page]);

  if (!content) return null;
  const s = content.stats || {};
  const stats = [
    ["sent", s.sent],
    ["delivered", s.delivered],
    ["read", s.read],
    ["queued", s.queued],
    ["failed", s.failed],
    ["skippedOptOut", s.skippedOptOut],
    ["skippedLimit", s.skippedLimit],
    ["optOuts", s.optOuts]
  ];

  return (
    <Dialog open={!!content} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{t("title", { name: content.name })}</DialogTitle>
      <DialogContent dividers>
        <Box
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
            gap: 8
          }}
        >
          {stats.map(([k, v]) => (
            <Stat key={k} label={t(`stats.${k}`)} value={v} />
          ))}
        </Box>
        <Typography
          variant="caption"
          color="textSecondary"
          display="block"
          style={{ margin: "6px 0 10px" }}
        >
          {t("statsHint")}
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("contact")}</TableCell>
              <TableCell>{t("occurrence")}</TableCell>
              <TableCell>{t("status")}</TableCell>
              <TableCell>{t("sentAt")}</TableCell>
              <TableCell>{t("detail")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.deliveries.map(d => (
              <TableRow key={d.id}>
                <TableCell>
                  {d.contact?.name || "–"}
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {d.contact?.number}
                  </Typography>
                </TableCell>
                <TableCell>
                  {d.isTest
                    ? t("test")
                    : String(d.occurrence || "").replace("T", " ")}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={t(`status_${d.status}`)}
                    style={{
                      background: COLORS[d.status] || "#757575",
                      color: "#fff"
                    }}
                  />
                </TableCell>
                <TableCell>{fmt(d.sentAt || d.scheduledAt)}</TableCell>
                <TableCell style={{ maxWidth: 260, wordBreak: "break-word" }}>
                  <Typography variant="caption">{d.error || ""}</Typography>
                </TableCell>
              </TableRow>
            ))}
            {!data.deliveries.length && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography variant="body2" color="textSecondary">
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {data.hasMore && (
          <Box mt={1} textAlign="center">
            <Button size="small" onClick={() => setPage(p => p + 1)}>
              {t("more")}
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("close")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ContentDeliveriesDialog;
