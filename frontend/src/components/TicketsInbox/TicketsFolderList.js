import React, {
  useState,
  useEffect,
  useReducer,
  useContext,
  useRef,
  useMemo
} from "react";

import { makeStyles } from "@material-ui/core/styles";
import List from "@material-ui/core/List";

import TicketListItem from "../TicketListItemCustom";
import TicketsListSkeleton from "../TicketsListSkeleton";

import useTickets from "../../hooks/useTickets";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { seesTeam } from "../../helpers/access";
import { SocketContext } from "../../context/Socket/SocketContext";
import toastError from "../../errors/toastError";
import { META_WINDOW_MS, OFFICIAL_CHANNEL } from "../../hooks/useMetaWindow";

/**
 * Lista de conversas da visualização por pastas (17/12/2026).
 * Recebe o filtro já montado pela pasta e mantém a lista viva pelo socket:
 * entra o que passa a combinar com o filtro, sai o que deixa de combinar.
 * Usada no computador e, desde 22/12/2026, também no celular.
 */

const useStyles = makeStyles(theme => ({
  wrapper: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: theme.spacing(6, 3),
    color: theme.palette.text.secondary,
    "& strong": {
      color: theme.palette.text.primary,
      fontSize: 15,
      marginBottom: 4
    }
  }
}));

const hasWaitInfo = t =>
  Object.prototype.hasOwnProperty.call(t, "waitingSince");

// Junta o ticket que chegou com o que já estava na lista sem perder o que o
// evento não traz (tempo de espera, presença).
const merge = (old, incoming) => {
  if (!old) return incoming;
  const next = { ...old, ...incoming };
  if (!hasWaitInfo(incoming)) next.waitingSince = old.waitingSince;
  if (incoming.presence === undefined) next.presence = old.presence;
  return next;
};

const byUpdated = (a, b) =>
  new Date(b.updatedAt) - new Date(a.updatedAt) || b.id - a.id;

const reducer = (state, action) => {
  switch (action.type) {
    case "LOAD": {
      const next = [...state];
      action.payload.forEach(ticket => {
        const i = next.findIndex(t => t.id === ticket.id);
        if (i !== -1) next[i] = merge(next[i], ticket);
        else next.push(ticket);
      });
      return next;
    }
    case "UPSERT": {
      const ticket = action.payload;
      const i = state.findIndex(t => t.id === ticket.id);
      const merged = merge(i !== -1 ? state[i] : null, ticket);
      const next = state.filter(t => t.id !== ticket.id);
      if (action.toTop) return [merged, ...next];
      const idx = next.findIndex(t => byUpdated(merged, t) < 0);
      next.splice(idx < 0 ? next.length : idx, 0, merged);
      return next;
    }
    case "PATCH": {
      const { id, patch } = action;
      return state.map(t => (t.id === id ? { ...t, ...patch } : t));
    }
    case "CONTACT":
      return state.map(t =>
        t.contactId === action.payload.id
          ? { ...t, contact: { ...t.contact, ...action.payload } }
          : t
      );
    case "PRESENCE":
      return state.map(t =>
        t.id === action.payload.ticketId
          ? { ...t, presence: action.payload.presence }
          : t
      );
    case "DELETE":
      return state.filter(t => t.id !== action.payload);
    case "RESET":
      return [];
    default:
      return state;
  }
};

const TicketsFolderList = ({
  filter,
  search,
  sortMode,
  compact,
  waitThresholds,
  groupActionButtons,
  onAccepted,
  onCountChange
}) => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [cursor, setCursor] = useState({ nextUpdatedAt: null });
  const [list, dispatch] = useReducer(reducer, []);
  const [now, setNow] = useState(Date.now());
  const listRef = useRef(list);
  useEffect(() => {
    listRef.current = list;
  }, [list]);

  // Relógio do "tempo de espera".
  useEffect(() => {
    const it = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(it);
  }, []);

  const isSearch = !!search;
  const filterKey = JSON.stringify({ filter, search });

  useEffect(() => {
    dispatch({ type: "RESET" });
    setCursor({ nextUpdatedAt: null });
  }, [filterKey]);

  const json = v => (v && v.length ? JSON.stringify(v) : undefined);
  const { tickets, loading, refetch, fetchSince } = useTickets({
    nextUpdatedAt: cursor.nextUpdatedAt,
    isSearch: isSearch ? "true" : undefined,
    searchParam: search || undefined,
    status: isSearch ? undefined : filter.status,
    notClosed: !isSearch && filter.notClosed ? "true" : undefined,
    groups: filter.groups ? "true" : undefined,
    showAll: "true",
    allQueues: filter.allQueues ? "true" : undefined,
    queueIds: JSON.stringify(filter.queueIds || []),
    whatsappIds: isSearch ? undefined : json(filter.whatsappIds),
    filterQueueIds: isSearch ? undefined : json(filter.filterQueueIds),
    noQueue: !isSearch && filter.noQueue ? "true" : undefined,
    userIds: isSearch ? undefined : json(filter.userIds),
    tags: json(filter.tags),
    withUnreadMessages: filter.unreadOnly ? "true" : undefined
  });

  useEffect(() => {
    dispatch({ type: "LOAD", payload: tickets });
  }, [tickets]);

  // O ticket combina com a pasta/filtros atuais?
  const matchesRef = useRef(() => false);
  matchesRef.current = ticket => {
    if (!ticket) return false;
    if (isSearch) return false; // busca não recebe novos itens ao vivo
    const f = filter;
    if (f.status && ticket.status !== f.status) return false;
    if (f.notClosed && ticket.status === "closed") return false;
    if (f.splitGroups && !!ticket.isGroup !== !!f.groups) return false;
    if (f.whatsappIds?.length && !f.whatsappIds.includes(ticket.whatsappId))
      return false;
    if (f.filterQueueIds?.length && !f.filterQueueIds.includes(ticket.queueId))
      return false;
    if (f.noQueue && ticket.queueId) return false;
    if (f.userIds?.length && !f.userIds.includes(ticket.userId)) return false;
    if (f.unreadOnly && !(ticket.unreadMessages > 0)) return false;
    if (
      f.tags?.length &&
      !f.tags.some(
        tag =>
          ticket.tags?.some(t => t.id === tag) ||
          ticket.contact?.tags?.some(t => t.id === tag)
      )
    )
      return false;
    // O servidor só manda as conversas que a pessoa pode ver; aqui separa as
    // que entram na lista: as dela e as aguardando, sem dono, nas filas dela.
    if (!seesTeam(user)) {
      const mine = ticket.userId === user.id;
      const waiting = ticket.status === "pending" && !ticket.userId;
      const myQueue = (f.queueIds || []).includes(ticket.queueId);
      if (!(mine || (waiting && myQueue))) return false;
    } else if (!f.allQueues) {
      if (ticket.queueId && !(f.queueIds || []).includes(ticket.queueId))
        return false;
    }
    return true;
  };

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    const matches = t => matchesRef.current(t);
    const inList = id => listRef.current.some(t => t.id === id);

    const STATUSES = ["open", "pending", "closed"];
    const onConnect = () => {
      socket.emit("joinNotification");
      STATUSES.forEach(st => socket.emit("joinTickets", st));
    };

    // "removeFromList" chega antes do update com o status novo. Só tira da
    // lista se nenhum update daquele ticket chegar logo em seguida (ex.:
    // transferido para uma fila que este atendente não acompanha).
    const removals = {};
    const cancelRemoval = id => {
      if (removals[id]) {
        clearTimeout(removals[id]);
        delete removals[id];
      }
    };

    const onTicket = data => {
      if (data.action === "updateUnread") {
        dispatch({
          type: "PATCH",
          id: data.ticketId,
          patch: { unreadMessages: 0 }
        });
        return;
      }
      if (data.action === "update" && data.ticket) {
        cancelRemoval(data.ticket.id);
        if (isSearch) {
          // Na busca só atualiza o que já está na tela.
          if (inList(data.ticket.id))
            dispatch({ type: "UPSERT", payload: data.ticket });
        } else if (matches(data.ticket)) {
          dispatch({ type: "UPSERT", payload: data.ticket });
        } else {
          dispatch({ type: "DELETE", payload: data.ticket.id });
        }
        return;
      }
      if (data.action === "delete") {
        dispatch({ type: "DELETE", payload: data.ticketId });
        return;
      }
      if (data.action === "removeFromList" && !isSearch) {
        const id = data.ticketId;
        cancelRemoval(id);
        removals[id] = setTimeout(() => {
          delete removals[id];
          dispatch({ type: "DELETE", payload: id });
        }, 1500);
      }
    };

    const onAppMessage = data => {
      if (data.action !== "create" || !data.ticket || !data.message) return;
      if (data.message.isDeleted) return;
      const old = listRef.current.find(t => t.id === data.ticket.id);
      const waitingSince = data.message.fromMe
        ? null
        : old?.waitingSince ||
          data.message.createdAt ||
          new Date().toISOString();
      const ticket = { ...data.ticket, waitingSince };
      // Número oficial: mensagem do cliente recomeça a janela de 24h da Meta.
      if (
        !data.message.fromMe &&
        data.ticket.whatsapp?.channel === OFFICIAL_CHANNEL
      ) {
        ticket.metaWindowClosesAt = new Date(
          new Date(data.message.createdAt || Date.now()).getTime() +
            META_WINDOW_MS
        ).toISOString();
      }
      if (matches(ticket)) {
        dispatch({ type: "UPSERT", payload: ticket, toTop: true });
      } else if (old) {
        if (isSearch) dispatch({ type: "UPSERT", payload: ticket });
        else dispatch({ type: "DELETE", payload: ticket.id });
      }
    };

    const onContact = data => {
      if (data.action === "update")
        dispatch({ type: "CONTACT", payload: data.contact });
    };
    const onPresence = data => dispatch({ type: "PRESENCE", payload: data });
    const onRefresh = required => {
      if (!required) return;
      const current = listRef.current;
      if (!current.length) {
        refetch();
        return;
      }
      const maxUpdatedAt = current.reduce(
        (max, t) => (t.updatedAt > max ? t.updatedAt : max),
        current[0].updatedAt
      );
      fetchSince(maxUpdatedAt)
        .then(news =>
          news.forEach(t => dispatch({ type: "UPSERT", payload: t }))
        )
        .catch(toastError);
    };

    socketManager.onConnect(onConnect);
    socket.on(`company-${companyId}-ticket`, onTicket);
    socket.on(`company-${companyId}-appMessage`, onAppMessage);
    socket.on(`company-${companyId}-contact`, onContact);
    socket.on(`company-${companyId}-presence`, onPresence);
    socket.on("wsRefreshRequired", onRefresh);

    return () => {
      Object.keys(removals).forEach(cancelRemoval);
      socket.emit("leaveNotification");
      STATUSES.forEach(st => socket.emit("leaveTickets", st));
      socket.disconnect();
    };
  }, [socketManager, isSearch, refetch, fetchSince]);

  const sorted = useMemo(() => {
    if (sortMode !== "wait") return list;
    const waitOf = t =>
      t.status !== "closed" && t.waitingSince
        ? new Date(t.waitingSince).getTime()
        : null;
    return [...list].sort((a, b) => {
      const wa = waitOf(a);
      const wb = waitOf(b);
      if (wa !== null && wb !== null) return wa - wb; // esperando há mais tempo primeiro
      if (wa !== null) return -1;
      if (wb !== null) return 1;
      return byUpdated(a, b);
    });
  }, [list, sortMode]);

  useEffect(() => {
    if (typeof onCountChange === "function") onCountChange(list.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.length]);

  const loadMore = () => {
    if (!list.length) return;
    // A paginação segue a ordem do servidor (mais recentes).
    const last = list.reduce(
      (min, t) => (byUpdated(min, t) < 0 ? t : min),
      list[0]
    );
    if (cursor.nextUpdatedAt === last.updatedAt) return;
    setCursor({ nextUpdatedAt: last.updatedAt });
  };

  const handleScroll = e => {
    if (loading) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + 100) < clientHeight) loadMore();
  };

  return (
    <div
      className={classes.wrapper}
      onScroll={handleScroll}
      data-testid="inbox-list"
    >
      <List style={{ paddingTop: 0 }}>
        {sorted.length === 0 && !loading ? (
          <div className={classes.empty}>
            <strong>{i18n.t("inbox.empty.title")}</strong>
            <span>{i18n.t("inbox.empty.message")}</span>
          </div>
        ) : (
          sorted.map(ticket => (
            <TicketListItem
              ticket={ticket}
              key={ticket.id}
              setTabOpen={onAccepted || (() => {})}
              groupActionButtons={groupActionButtons}
              compact={compact}
              waitThresholds={waitThresholds}
              now={now}
            />
          ))
        )}
        {loading && <TicketsListSkeleton />}
      </List>
    </div>
  );
};

export default TicketsFolderList;
