import React, { useContext, useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  Chip,
  Menu,
  MenuItem,
  Paper,
  Typography
} from "@material-ui/core";
import { toast } from "react-toastify";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import DealModal from "./DealModal";
import TimelineModal from "./TimelineModal";
import { formatCurrency } from "./utils";

const STATUS_COLORS = { open: "#1565C0", won: "#2E7D32", lost: "#C62828" };

/**
 * Seção "Negócios" no painel do contato (dentro do atendimento): negócios do
 * cliente em todos os funis, criar negócio ligado à conversa e linha do tempo.
 */
const ContactDealsSection = ({ contact, ticket }) => {
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [deals, setDeals] = useState([]);
  const [modal, setModal] = useState({ open: false, dealId: null });
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [manualFlows, setManualFlows] = useState([]);
  const [flowMenu, setFlowMenu] = useState(null);

  const load = useCallback(async () => {
    if (!contact?.id) return;
    try {
      const { data } = await api.get(`/crm/contacts/${contact.id}/deals`);
      setDeals(Array.isArray(data) ? data : []);
    } catch (err) {
      toastError(err);
    }
  }, [contact]);

  useEffect(() => {
    load();
  }, [load]);

  // Fluxos com gatilho manual (ativos) que podem ser iniciados daqui
  useEffect(() => {
    let active = true;
    api
      .get("/flows/manual")
      .then(
        ({ data }) => active && setManualFlows(Array.isArray(data) ? data : [])
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const startFlow = async flow => {
    setFlowMenu(null);
    try {
      const { data } = await api.post(`/flows/${flow.id}/start`, {
        contactId: contact.id,
        ticketId: ticket?.id || null
      });
      if (data?.runId)
        toast.success(
          i18n.t("flows.toasts.manualStarted", { name: flow.name })
        );
      else toast.info(i18n.t("flows.toasts.manualSkipped"));
    } catch (err) {
      toastError(err);
    }
  };

  useEffect(() => {
    if (!user?.companyId || !contact?.id) return undefined;
    const socket = socketManager.GetSocket(user.companyId);
    const onDeal = data => {
      if (data?.deal?.contactId === contact.id || data?.action === "delete")
        load();
    };
    socket.on("crmDeal", onDeal);
    return () => {
      socket.off("crmDeal", onDeal);
    };
  }, [user, socketManager, contact, load]);

  if (!contact?.id) return null;

  return (
    <Paper square variant="outlined" style={{ marginTop: 8, padding: 8 }}>
      <Box
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        <Typography variant="subtitle1">
          {i18n.t("crm.contact.title")}
        </Typography>
        <Button
          size="small"
          color="primary"
          onClick={() => setTimelineOpen(true)}
        >
          {i18n.t("crm.contact.timeline")}
        </Button>
      </Box>
      {deals.length === 0 && (
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ margin: "4px 0 8px" }}
        >
          {i18n.t("crm.contact.empty")}
        </Typography>
      )}
      {deals.map(deal => (
        <Box
          key={deal.id}
          onClick={() => setModal({ open: true, dealId: deal.id })}
          style={{
            cursor: "pointer",
            borderLeft: `3px solid ${deal.pipeline?.color || "#90A4AE"}`,
            padding: "4px 8px",
            margin: "6px 0"
          }}
        >
          <Typography variant="body2" style={{ fontWeight: 500 }} noWrap>
            {deal.title}
          </Typography>
          <Typography
            variant="caption"
            color="textSecondary"
            display="block"
            noWrap
          >
            {deal.pipeline?.name} · {deal.stage?.name}
            {Number(deal.value) ? ` · ${formatCurrency(deal.value)}` : ""}
          </Typography>
          {deal.status !== "open" && (
            <Chip
              size="small"
              label={i18n.t(`crm.status.${deal.status}`)}
              style={{
                background: STATUS_COLORS[deal.status],
                color: "#fff",
                height: 18,
                fontSize: 11
              }}
            />
          )}
        </Box>
      ))}
      <Button
        variant="outlined"
        color="primary"
        size="small"
        fullWidth
        style={{ marginTop: 4 }}
        onClick={() => setModal({ open: true, dealId: null })}
      >
        {i18n.t("crm.contact.newDeal")}
      </Button>
      {manualFlows.length > 0 && (
        <>
          <Button
            size="small"
            fullWidth
            style={{ marginTop: 4 }}
            onClick={e => setFlowMenu(e.currentTarget)}
          >
            {i18n.t("flows.contact.start")}
          </Button>
          <Menu
            anchorEl={flowMenu}
            open={Boolean(flowMenu)}
            onClose={() => setFlowMenu(null)}
          >
            {manualFlows.map(f => (
              <MenuItem key={f.id} onClick={() => startFlow(f)}>
                {f.name}
              </MenuItem>
            ))}
          </Menu>
        </>
      )}

      <DealModal
        open={modal.open}
        dealId={modal.dealId}
        initialValues={{
          contactId: contact.id,
          contactName: contact.name,
          ticketId: ticket?.id || null
        }}
        onClose={() => setModal({ open: false, dealId: null })}
        onSaved={load}
      />
      <TimelineModal
        open={timelineOpen}
        contactId={contact.id}
        onClose={() => setTimelineOpen(false)}
      />
    </Paper>
  );
};

export default ContactDealsSection;
