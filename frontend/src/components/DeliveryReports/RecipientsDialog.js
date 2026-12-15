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
  Tooltip,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { STATUS_COLORS, fmtDateTime } from "./common";

const t = (k, o) =>
  i18n.t(`deliveryReports.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });
const STATUSES = [
  "",
  "read",
  "delivered",
  "sent",
  "failed",
  "pending",
  "skipped"
];

/** Destinatários de um envio, com filtro por situação. */
const RecipientsDialog = ({ item, params, onClose }) => {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    recipients: [],
    count: 0,
    hasMore: false
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setStatus("");
    setPage(1);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    let alive = true;
    setLoading(true);
    api
      .get("/delivery-reports/recipients", {
        params: { ...params, item: item.key, status: status || undefined, page }
      })
      .then(({ data: d }) => {
        if (!alive) return;
        setData(prev =>
          page === 1
            ? d
            : { ...d, recipients: [...prev.recipients, ...d.recipients] }
        );
      })
      .catch(toastError)
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [item, params, status, page]);

  if (!item) return null;

  return (
    <Dialog open={!!item} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        {item.name}
        <Typography variant="body2" color="textSecondary">
          {t(`source.${item.source}`)} · {item.whatsapp} · {item.template}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Box
          style={{
            display: "flex",
            gap: 6,
            flexWrap: "wrap",
            marginBottom: 12
          }}
        >
          {STATUSES.map(s => (
            <Chip
              key={s || "all"}
              size="small"
              clickable
              label={
                s
                  ? `${t(`status.${s}`)} · ${item[s] ?? 0}`
                  : `${t("all")} · ${item.total}`
              }
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              style={
                status === s
                  ? {
                      background: s ? STATUS_COLORS[s] : undefined,
                      color: s ? "#fff" : undefined
                    }
                  : undefined
              }
              color={status === s && !s ? "primary" : "default"}
              data-testid={`filter-${s || "all"}`}
            />
          ))}
        </Box>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("columns.contact")}</TableCell>
              <TableCell>{t("columns.sentAt")}</TableCell>
              <TableCell>{t("columns.status")}</TableCell>
              <TableCell>{t("columns.deliveredAt")}</TableCell>
              <TableCell>{t("columns.readAt")}</TableCell>
              <TableCell>{t("columns.engagement")}</TableCell>
              <TableCell>{t("columns.reason")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.recipients.map((r, i) => (
              <TableRow key={`${r.number}-${r.at}-${i}`}>
                <TableCell>
                  {r.name || "–"}
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    display="block"
                  >
                    {r.number}
                  </Typography>
                </TableCell>
                <TableCell>{fmtDateTime(r.at)}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={t(`status.${r.status}`)}
                    style={{
                      background: STATUS_COLORS[r.status],
                      color: "#fff"
                    }}
                  />
                  {r.status === "sent" && !r.tracked && (
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                    >
                      {t("untrackedShort")}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>{fmtDateTime(r.deliveredAt)}</TableCell>
                <TableCell>{fmtDateTime(r.readAt)}</TableCell>
                <TableCell>
                  {r.clicked ? t("clicked") : r.replied ? t("replied") : "–"}
                </TableCell>
                <TableCell style={{ maxWidth: 280 }}>
                  {r.reason ? (
                    <Tooltip title={r.rawReason || ""}>
                      <span>{r.reason}</span>
                    </Tooltip>
                  ) : (
                    "–"
                  )}
                </TableCell>
              </TableRow>
            ))}
            {!loading && !data.recipients.length && (
              <TableRow>
                <TableCell colSpan={7}>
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
            <Button
              size="small"
              disabled={loading}
              onClick={() => setPage(p => p + 1)}
            >
              {t("more")}
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Typography
          variant="caption"
          color="textSecondary"
          style={{ marginRight: "auto", paddingLeft: 12 }}
        >
          {t("recipientsCount", { n: data.count })}
        </Typography>
        <Button onClick={onClose}>{t("close")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default RecipientsDialog;
