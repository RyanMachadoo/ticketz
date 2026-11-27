import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography
} from "@material-ui/core";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { formatDateTime } from "./utils";

const KIND_COLORS = {
  ticket_opened: "#1565C0",
  ticket_closed: "#455A64",
  campaign: "#6A1B9A",
  journey: "#00838F",
  survey: "#EF6C00",
  deal_won: "#2E7D32",
  deal_lost: "#C62828"
};

/** Linha do tempo do cliente: tudo o que aconteceu com ele, em todos os setores. */
const TimelineModal = ({ open, onClose, contactId }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ contact: null, items: [] });

  useEffect(() => {
    if (!open || !contactId) return;
    setLoading(true);
    api
      .get(`/crm/contacts/${contactId}/timeline`)
      .then(({ data: res }) => setData(res || { contact: null, items: [] }))
      .catch(toastError)
      .finally(() => setLoading(false));
  }, [open, contactId]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      scroll="paper"
    >
      <DialogTitle>
        {i18n.t("crm.timeline.title")}
        {data.contact && (
          <Typography variant="body2" color="textSecondary">
            {data.contact.name} · {data.contact.number}
          </Typography>
        )}
      </DialogTitle>
      <DialogContent dividers>
        {loading && (
          <Box style={{ textAlign: "center", padding: 24 }}>
            <CircularProgress size={28} />
          </Box>
        )}
        {!loading && data.items.length === 0 && (
          <Typography color="textSecondary">
            {i18n.t("crm.timeline.empty")}
          </Typography>
        )}
        {!loading &&
          data.items.map((item, index) => (
            <Box
              key={`${item.kind}-${index}`}
              style={{
                borderLeft: `3px solid ${item.color || KIND_COLORS[item.kind] || "#90A4AE"}`,
                padding: "4px 10px",
                marginBottom: 10
              }}
            >
              <Typography variant="body2" style={{ fontWeight: 500 }}>
                {item.title}
              </Typography>
              {item.detail && (
                <Typography
                  variant="body2"
                  color="textSecondary"
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {item.detail}
                </Typography>
              )}
              <Typography variant="caption" color="textSecondary">
                {formatDateTime(item.at)}
              </Typography>
            </Box>
          ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          {i18n.t("crm.common.close")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TimelineModal;
