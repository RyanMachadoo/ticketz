import React, { useState, useEffect, useRef, useContext } from "react";

import { useHistory, useParams } from "react-router-dom";
import { parseISO, format, isSameDay } from "date-fns";
import clsx from "clsx";

import { makeStyles, useTheme, alpha } from "@material-ui/core/styles";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";
import ListItemAvatar from "@material-ui/core/ListItemAvatar";
import ListItemSecondaryAction from "@material-ui/core/ListItemSecondaryAction";
import Typography from "@material-ui/core/Typography";
import Avatar from "@material-ui/core/Avatar";
import Divider from "@material-ui/core/Divider";
import Badge from "@material-ui/core/Badge";
import Box from "@material-ui/core/Box";

import { i18n } from "../../translate/i18n";
import { formatWhatsappContactName } from "../../helpers/formatWhatsappDisplay";

import api from "../../services/api";
import ButtonWithSpinner from "../ButtonWithSpinner";
import WhatsMarked from "react-whatsmarked";
import { Tooltip } from "@material-ui/core";
import { AuthContext } from "../../context/Auth/AuthContext";
import { seesTeam } from "../../helpers/access";
import { TicketsContext } from "../../context/Tickets/TicketsContext";
import toastError from "../../errors/toastError";
import { v4 as uuidv4 } from "uuid";

import RoomIcon from "@material-ui/icons/Room";
import WhatsAppIcon from "@material-ui/icons/WhatsApp";
import AndroidIcon from "@material-ui/icons/Android";
import VisibilityIcon from "@material-ui/icons/Visibility";
import TicketMessagesDialog from "../TicketMessagesDialog";
import DoneIcon from "@material-ui/icons/Done";
import ClearOutlinedIcon from "@material-ui/icons/ClearOutlined";
import { generateColor } from "../../helpers/colorGenerator";
import { getInitials } from "../../helpers/getInitials";
import pastRelativeDate from "../../helpers/pastRelativeDate";
import { isContactsCard } from "../../helpers/contactsCard";
import TagsLine from "../TagsLine";
import { MetaWindowBadge } from "../MetaWindow";
import AccessTimeIcon from "@material-ui/icons/AccessTime";

const useStyles = makeStyles(theme => ({
  ticket: {
    position: "relative",
    height: 96,
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 18,
    transition: "background-color 150ms",
    "&.Mui-selected": {
      backgroundColor: alpha(theme.palette.primary.main, 0.08),
      "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.12) }
    }
  },

  pendingTicket: {
    cursor: "unset"
  },

  noTicketsDiv: {
    display: "flex",
    height: "100px",
    margin: 40,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  },

  noTicketsText: {
    textAlign: "center",
    color: "rgb(104, 121, 146)",
    fontSize: "14px",
    lineHeight: "1.4"
  },

  noTicketsTitle: {
    textAlign: "center",
    fontSize: "16px",
    fontWeight: "600",
    margin: "0px"
  },

  contactNameWrapper: {
    display: "grid",
    justifyContent: "space-between"
  },

  lastMessageTime: {
    justifySelf: "flex-end",
    textAlign: "right",
    position: "relative",
    top: -23,
    fontSize: 12
  },

  closedBadge: {
    alignSelf: "center",
    justifySelf: "flex-end",
    marginRight: 32,
    marginLeft: "auto"
  },

  contactLastMessage: {},

  newMessagesCount: {
    alignSelf: "center",
    marginRight: 0,
    marginLeft: "auto",
    top: -10,
    right: 10
  },

  badgeStyle: {
    color: "white",
    backgroundColor: theme.palette.success.main,
    fontWeight: 700,
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    right: 0,
    top: 10
  },

  acceptButton: {
    position: "absolute",
    right: "108px"
  },

  ticketQueueColor: {
    flex: "none",
    width: "4px",
    height: "calc(100% - 20px)",
    position: "absolute",
    top: 10,
    left: 6,
    borderRadius: 4
  },

  ticketInfo: {
    position: "relative",
    top: 0
  },

  ticketInfo1: {
    position: "relative",
    top: 40,
    right: 0
  },
  // Selos (espera, janela, atendente, conexão, fila) numa linha só, sem passar
  // por baixo dos botões da direita.
  chipRow: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    overflow: "hidden",
    position: "relative",
    top: -6,
    "& > *": { flex: "none" },
    "& > $chip": { flex: "0 1 auto" }
  },
  // No celular a conexão some do cartão: sobra espaço para atendente e fila.
  chipWide: { [theme.breakpoints.down("xs")]: { display: "none" } },
  chip: {
    minWidth: 0,
    height: 18,
    padding: "0 7px",
    borderRadius: 6,
    fontSize: 10.5,
    fontWeight: 700,
    lineHeight: "18px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis"
  },
  Radiusdot: {
    "& .MuiBadge-badge": {
      borderRadius: 2,
      position: "inherit",
      height: 16,
      margin: 2,
      padding: 3,
      fontSize: 10
    },
    "& .MuiBadge-anchorOriginTopRightRectangle": {
      transform: "scale(1) translate(0%, -40%)"
    }
  },
  presence: {
    color: theme.palette.success.main,
    fontWeight: 600
  },
  actionIcon: {
    padding: 4,
    height: 26,
    width: 26,
    borderRadius: 8,
    cursor: "pointer",
    transition:
      "transform 150ms cubic-bezier(0.2, 0, 0, 1), background-color 150ms, color 150ms",
    "&:hover": { transform: "translateY(-1px) scale(1.06)" },
    "&:active": { transform: "scale(0.94)" }
  },
  actionDanger: {
    color: theme.palette.error.main,
    backgroundColor: alpha(theme.palette.error.main, 0.1),
    "&:hover": { backgroundColor: theme.palette.error.main, color: "#fff" }
  },
  actionInfo: {
    color: theme.palette.info.main,
    backgroundColor: alpha(theme.palette.info.main, 0.1),
    "&:hover": { backgroundColor: theme.palette.info.main, color: "#fff" }
  },
  actionAccept: {
    color: "#fff",
    backgroundColor: theme.palette.success.main,
    boxShadow: `0 2px 8px ${alpha(theme.palette.success.main, 0.35)}`,
    "&:hover": { backgroundColor: theme.palette.success.dark }
  },
  ticketContainer: {
    animation: "tzFadeIn 240ms both"
  },
  // Tempo de espera do cliente (visualização por pastas, 17/12/2026)
  waitBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    height: 18,
    padding: "0 6px",
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 700,
    whiteSpace: "nowrap",
    lineHeight: 1,
    "& svg": { fontSize: 12 }
  },
  // Lista compacta
  compactItem: {
    position: "relative",
    minHeight: 58,
    paddingTop: 6,
    paddingBottom: 6,
    paddingLeft: 16,
    paddingRight: 10,
    gap: 10,
    transition: "background-color 150ms",
    "&.Mui-selected": {
      backgroundColor: alpha(theme.palette.primary.main, 0.08),
      "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.12) }
    }
  },
  compactQueueColor: {
    position: "absolute",
    left: 5,
    top: 8,
    bottom: 8,
    width: 3,
    borderRadius: 3
  },
  compactBody: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 2
  },
  compactRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    minWidth: 0
  },
  compactName: {
    flex: 1,
    minWidth: 0,
    fontSize: 13.5,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  },
  compactMsg: {
    flex: 1,
    minWidth: 0,
    fontSize: 12.5,
    color: theme.palette.text.secondary,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  },
  compactTime: {
    fontSize: 11,
    color: theme.palette.text.secondary,
    whiteSpace: "nowrap"
  },
  compactUnread: {
    minWidth: 18,
    height: 18,
    padding: "0 5px",
    borderRadius: 9,
    fontSize: 11,
    fontWeight: 700,
    color: "#fff",
    backgroundColor: theme.palette.success.main,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center"
  }
}));

// "12 min", "2 h 05", "3 d"
export const formatWait = ms => {
  const min = Math.max(0, Math.floor(ms / 60000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ${String(min % 60).padStart(2, "0")}`;
  return `${Math.floor(h / 24)} d`;
};

const WaitBadge = ({ ticket, thresholds, now, className, style }) => {
  const theme = useTheme();
  if (!thresholds || !ticket.waitingSince || ticket.status === "closed") {
    return null;
  }
  const ms = (now || Date.now()) - new Date(ticket.waitingSince).getTime();
  if (!Number.isFinite(ms)) return null;
  const min = ms / 60000;
  let color = theme.palette.success.main;
  let level = "ok";
  if (min >= thresholds.red) {
    color = theme.palette.error.main;
    level = "red";
  } else if (min >= thresholds.yellow) {
    color = theme.palette.warning.main;
    level = "yellow";
  }
  const time = formatWait(ms);
  return (
    <Tooltip title={i18n.t("inbox.waiting", { time })}>
      <span
        className={className}
        data-testid="wait-badge"
        data-level={level}
        style={{ color, backgroundColor: alpha(color, 0.12), ...style }}
      >
        <AccessTimeIcon />
        {time}
      </span>
    </Tooltip>
  );
};

const TicketListItemCustom = ({
  ticket,
  setTabOpen,
  groupActionButtons,
  compact,
  waitThresholds,
  now
}) => {
  const classes = useStyles();
  const theme = useTheme();

  const history = useHistory();
  const [ticketUser, setTicketUser] = useState(null);
  const [whatsAppName, setWhatsAppName] = useState(null);

  const [openTicketMessageDialog, setOpenTicketMessageDialog] = useState(false);
  const { ticketId } = useParams();
  const isMounted = useRef(true);
  const { setCurrentTicket } = useContext(TicketsContext);
  const { user } = useContext(AuthContext);
  const canPeek = seesTeam(user); // ver sem assumir

  useEffect(() => {
    if (ticket.userId && ticket.user) {
      setTicketUser(ticket.user.name);
    }

    if (ticket.whatsappId && ticket.whatsapp) {
      setWhatsAppName(ticket.whatsapp.name);
    }

    return () => {
      isMounted.current = false;
    };
  }, [ticket]);

  const handleCloseTicket = async id => {
    try {
      await api.put(`/tickets/${id}`, {
        status: "closed",
        justClose: true,
        userId: user?.id
      });
    } catch (err) {
      toastError(err);
    }
    history.push(`/tickets/`);
  };

  const handleAcceptTicket = async id => {
    try {
      await api.put(`/tickets/${id}`, {
        status: "open",
        userId: user?.id
      });
    } catch (err) {
      toastError(err);
    }

    history.push(`/tickets/${ticket.uuid}`);
    setTabOpen("open");
  };

  const handleSelectTicket = ticket => {
    const code = uuidv4();
    const { id, uuid } = ticket;
    setCurrentTicket({ id, uuid, code });
  };

  // Chips (atendente, conexão, fila) e ações rápidas — visual novo (14/12/2026).
  const userChip = (
    <span
      className={classes.chip}
      style={{
        backgroundColor: alpha(theme.palette.primary.main, 0.12),
        color: theme.palette.primary.main
      }}
    >
      {ticketUser}
    </span>
  );
  const connectionChip = ticket.whatsappId && (
    <span
      className={clsx(classes.chip, classes.chipWide)}
      style={{
        backgroundColor: theme.palette.action.hover,
        color: theme.palette.text.secondary,
        boxShadow: `inset 0 0 0 1px ${theme.palette.divider}`
      }}
    >
      {whatsAppName}
    </span>
  );
  const queueChip = ticket.queue?.name !== null && (
    <span
      className={classes.chip}
      style={{
        backgroundColor: ticket.queue?.color || "#7C7C7C",
        color: "white"
      }}
    >
      {ticket.queue?.name || "Sem fila"}
    </span>
  );
  const closeAction = style => (
    <Tooltip title="Fechar Conversa">
      <ClearOutlinedIcon
        onClick={() => handleCloseTicket(ticket.id)}
        fontSize="small"
        className={clsx(classes.actionIcon, classes.actionDanger)}
        style={style}
      />
    </Tooltip>
  );
  const peekAction = style => (
    <Tooltip title="Espiar Conversa">
      <VisibilityIcon
        onClick={e => {
          e.stopPropagation();
          setOpenTicketMessageDialog(true);
        }}
        fontSize="small"
        className={clsx(classes.actionIcon, classes.actionInfo)}
        style={style}
      />
    </Tooltip>
  );
  const chatbotIcon = ticket.chatbot && (
    <Tooltip title="Chatbot">
      <AndroidIcon
        fontSize="small"
        style={{ color: theme.palette.text.secondary, marginRight: 5 }}
      />
    </Tooltip>
  );

  const waitBadge = (
    <WaitBadge
      ticket={ticket}
      thresholds={waitThresholds}
      now={now}
      className={classes.waitBadge}
    />
  );

  const windowBadge = <MetaWindowBadge ticket={ticket} now={now} />;
  // Espaço dos botões da direita (30px cada), para os selos não invadirem.
  const chips = (actions, children) => (
    <div
      className={classes.chipRow}
      style={{ marginRight: actions * 30 }}
      data-testid="ticket-chips"
    >
      {waitBadge}
      {windowBadge}
      {children}
      {chatbotIcon}
    </div>
  );

  const renderTicketInfo = () => {
    if (ticketUser && ticket.status !== "pending") {
      return (
        <>
          {chips(
            (ticket.status === "open" ? 1 : 0) + (canPeek ? 1 : 0),
            <>
              {userChip}
              {connectionChip}
              {queueChip}
            </>
          )}
          {ticket.status === "open" &&
            closeAction({ position: "absolute", right: 0, top: -8 })}
          {canPeek &&
            peekAction({
              position: "absolute",
              right: ticket.status === "open" ? 30 : 0,
              top: -8
            })}
        </>
      );
    }
    return (
      <>
        {chips(
          3,
          <>
            {connectionChip}
            {queueChip}
          </>
        )}
        {(ticket.status === "pending" || ticket.status === "open") &&
          (groupActionButtons || !ticket.isGroup) &&
          closeAction({ position: "absolute", right: 60, top: -8 })}
        {ticket.status === "pending" &&
          (groupActionButtons || !ticket.isGroup) && (
            <Tooltip title="Aceitar Conversa">
              <DoneIcon
                onClick={() => handleAcceptTicket(ticket.id)}
                fontSize="small"
                className={clsx(classes.actionIcon, classes.actionAccept)}
                style={{ position: "absolute", right: 30, top: -8 }}
              />
            </Tooltip>
          )}
        {canPeek &&
          (groupActionButtons || !ticket.isGroup) &&
          peekAction({ position: "absolute", right: 0, top: -8 })}
      </>
    );
  };

  const lastMessagePreview = () => {
    if (["composing", "recording"].includes(ticket?.presence)) {
      return (
        <span className={classes.presence}>
          {i18n.t(`presence.${ticket.presence}`)}
        </span>
      );
    }
    if (!ticket.lastMessage) return null;
    if (ticket.lastMessage.includes("data:image/png;base64"))
      return "Localização";
    if (isContactsCard(ticket.lastMessage)) return "🪪";
    return (
      <WhatsMarked oneline>{ticket.lastMessage.split("\n")[0]}</WhatsMarked>
    );
  };

  const pendingLocked =
    (groupActionButtons || !ticket.isGroup) && ticket.status === "pending";

  if (compact) {
    return (
      <div
        key={`ticket-${ticket.id}`}
        className={classes.ticketContainer}
        data-testid="ticket-item"
        data-ticket-id={ticket.id}
      >
        <ListItem
          dense
          button
          onClick={() => {
            if (pendingLocked) return;
            handleSelectTicket(ticket);
          }}
          selected={ticketId && +ticketId === ticket.id}
          className={clsx(classes.compactItem, {
            [classes.pendingTicket]: ticket.status === "pending"
          })}
        >
          <span
            className={classes.compactQueueColor}
            style={{ backgroundColor: ticket.queue?.color || "#7C7C7C" }}
          />
          <Avatar
            style={{
              backgroundColor: generateColor(ticket?.contact?.number),
              color: "white",
              fontWeight: 600,
              width: 34,
              height: 34,
              fontSize: 13
            }}
            src={ticket?.contact?.profilePicUrl}
          >
            {getInitials(ticket?.contact?.name || "")}
          </Avatar>
          <div className={classes.compactBody}>
            <div className={classes.compactRow}>
              <Typography
                component="span"
                className={classes.compactName}
                style={{ fontWeight: ticket.unreadMessages ? 700 : 500 }}
              >
                {formatWhatsappContactName(ticket.contact, ticket)}
              </Typography>
              <WaitBadge
                ticket={ticket}
                thresholds={waitThresholds}
                now={now}
                className={classes.waitBadge}
              />
              <MetaWindowBadge ticket={ticket} now={now} />
              <span className={classes.compactTime}>
                {ticket.updatedAt &&
                  pastRelativeDate(parseISO(ticket.updatedAt))}
              </span>
            </div>
            <div className={classes.compactRow}>
              <span className={classes.compactMsg}>{lastMessagePreview()}</span>
              {ticket.status === "open" && ticketUser && (
                <span className={classes.compactTime}>{ticketUser}</span>
              )}
              {ticket.unreadMessages > 0 && (
                <span className={classes.compactUnread}>
                  {ticket.unreadMessages}
                </span>
              )}
              {pendingLocked && (
                <Tooltip title="Aceitar Conversa">
                  <DoneIcon
                    data-testid="compact-accept"
                    onClick={e => {
                      e.stopPropagation();
                      handleAcceptTicket(ticket.id);
                    }}
                    fontSize="small"
                    className={clsx(classes.actionIcon, classes.actionAccept)}
                  />
                </Tooltip>
              )}
            </div>
          </div>
        </ListItem>
        <Divider component="li" />
      </div>
    );
  }

  return (
    <div
      key={`ticket-${ticket.id}`}
      className={classes.ticketContainer}
      data-testid="ticket-item"
      data-ticket-id={ticket.id}
    >
      <TicketMessagesDialog
        open={openTicketMessageDialog}
        handleClose={() => setOpenTicketMessageDialog(false)}
        ticketId={ticket.id}
      ></TicketMessagesDialog>
      <ListItem
        dense
        button
        onClick={e => {
          if (
            (groupActionButtons || !ticket.isGroup) &&
            ticket.status === "pending"
          )
            return;
          handleSelectTicket(ticket);
        }}
        selected={ticketId && +ticketId === ticket.id}
        className={clsx(classes.ticket, {
          [classes.pendingTicket]: ticket.status === "pending"
        })}
      >
        <Tooltip
          arrow
          placement="right"
          title={ticket.queue?.name || "Sem fila"}
        >
          <span
            style={{ backgroundColor: ticket.queue?.color || "#7C7C7C" }}
            className={classes.ticketQueueColor}
          ></span>
        </Tooltip>
        <ListItemAvatar>
          <Avatar
            style={{
              backgroundColor: generateColor(ticket?.contact?.number),
              color: "white",
              fontWeight: 600,
              width: 44,
              height: 44,
              boxShadow: `0 0 0 2px ${theme.palette.background.paper}, 0 0 0 3px ${theme.palette.divider}`
            }}
            src={ticket?.contact?.profilePicUrl}
          >
            {getInitials(ticket?.contact?.name || "")}
          </Avatar>
        </ListItemAvatar>
        <ListItemText
          style={{ paddingBottom: 10 }}
          disableTypography
          primary={
            <span className={classes.contactNameWrapper}>
              <Typography
                noWrap
                component="span"
                variant="body2"
                color="textPrimary"
              >
                {ticket.channel === "whatsapp" && (
                  <Tooltip title={`Atribuido à ${ticketUser}`}>
                    <WhatsAppIcon
                      fontSize="inherit"
                      style={{ color: theme.palette.success.main }}
                    />
                  </Tooltip>
                )}{" "}
                {formatWhatsappContactName(ticket.contact, ticket)}
              </Typography>
            </span>
          }
          secondary={
            <span className={classes.contactNameWrapper}>
              <Typography
                className={classes.contactLastMessage}
                noWrap
                component="span"
                variant="body2"
                color="textSecondary"
              >
                {["composing", "recording"].includes(ticket?.presence) ? (
                  <span className={classes.presence}>
                    {i18n.t(`presence.${ticket.presence}`)}
                  </span>
                ) : (
                  <>
                    {ticket.lastMessage?.includes("data:image/png;base64") ? (
                      <div>Localização</div>
                    ) : (
                      <WhatsMarked oneline>
                        {isContactsCard(ticket.lastMessage)
                          ? "🪪"
                          : ticket.lastMessage.split("\n")[0]}
                      </WhatsMarked>
                    )}
                  </>
                )}
              </Typography>
              <TagsLine ticket={ticket} />
              <ListItemSecondaryAction style={{ left: 73 }}>
                <Box className={classes.ticketInfo1}>{renderTicketInfo()}</Box>
              </ListItemSecondaryAction>
            </span>
          }
        />
        <ListItemSecondaryAction style={{}}>
          {ticket.status === "closed" && (
            <Badge
              className={classes.Radiusdot}
              badgeContent={i18n.t("common.closed")}
              //color="primary"
              style={{
                backgroundColor: ticket.queue?.color || "#ff0000",
                height: 18,
                padding: 5,
                paddingHorizontal: 12,
                borderRadius: 7,
                color: "white",
                top: -28,
                marginRight: 5
              }}
            />
          )}

          {ticket.lastMessage && (
            <>
              <Typography
                className={classes.lastMessageTime}
                component="span"
                variant="body2"
                color="textSecondary"
              >
                {pastRelativeDate(parseISO(ticket.updatedAt))}
              </Typography>

              <Badge
                className={classes.newMessagesCount}
                badgeContent={
                  ticket.unreadMessages ? ticket.unreadMessages : null
                }
                classes={{
                  badge: classes.badgeStyle
                }}
              />
              <br />
            </>
          )}
        </ListItemSecondaryAction>
      </ListItem>
      <Divider variant="inset" component="li" />
    </div>
  );
};

export default TicketListItemCustom;
