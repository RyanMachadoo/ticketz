import { useContext, useEffect, useState } from "react";

import api from "../../services/api";
import { SocketContext } from "../../context/Socket/SocketContext";

/**
 * Janela de atendimento de 24h da Meta (22/12/2026). Só vale para conexões
 * oficiais: até 24h depois da última mensagem do cliente dá para responder
 * livremente; depois disso, só template. A trava de verdade fica no servidor.
 */
export const META_WINDOW_MS = 24 * 60 * 60 * 1000;
export const OFFICIAL_CHANNEL = "whatsapp_oficial";

// Quando avisar: menos de 4h = atenção; menos de 1h = urgente.
const WARN_MS = 4 * 60 * 60 * 1000;
const URGENT_MS = 60 * 60 * 1000;

/** "ok" | "warn" | "urgent" | "closed" */
export const windowLevel = (closesAt, now = Date.now()) => {
  const left = closesAt ? new Date(closesAt).getTime() - now : 0;
  if (left <= 0) return "closed";
  if (left < URGENT_MS) return "urgent";
  return left < WARN_MS ? "warn" : "ok";
};

/** "5 h 12 min", "42 min" (nunca "0 min" com a janela ainda aberta) */
export const formatLeft = (closesAt, now = Date.now()) => {
  const min = Math.max(
    1,
    Math.ceil((new Date(closesAt).getTime() - now) / 60000)
  );
  const h = Math.floor(min / 60);
  if (!h) return `${min} min`;
  return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
};

const EMPTY = {
  official: false,
  open: true,
  closesAt: null,
  lastCustomerAt: null
};

const useMetaWindow = ticket => {
  const ticketId = ticket?.id;
  const socketManager = useContext(SocketContext);
  const [state, setState] = useState(EMPTY);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    setState(EMPTY);
    if (!ticketId) return undefined;
    let alive = true;
    const load = () =>
      api
        .get(`/tickets/${ticketId}/meta-window`)
        .then(({ data }) => {
          if (!alive) return;
          setNow(Date.now());
          setState(data);
        })
        .catch(() => null); // sem resposta não bloqueia: o servidor confere

    load();

    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    const event = `company-${companyId}-appMessage`;
    const onMessage = data => {
      if (
        data.action === "create" &&
        data.message?.ticketId === ticketId &&
        !data.message.fromMe
      ) {
        load(); // o cliente falou: a janela recomeça
      }
    };
    socket.on(event, onMessage);
    // Volta de aba/celular em repouso: confere de novo.
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisible);
      socket.disconnect();
    };
  }, [ticketId, socketManager]);

  useEffect(() => {
    if (!state.official || !state.closesAt) return undefined;
    const it = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(it);
  }, [state.official, state.closesAt]);

  const level = state.official ? windowLevel(state.closesAt, now) : "ok";
  return { ...state, now, level, closed: state.official && level === "closed" };
};

export default useMetaWindow;
