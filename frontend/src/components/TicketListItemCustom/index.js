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
  }
}));

const chipBase = {
  height: 18,
  padding: 5,
  position: "inherit",
  borderRadius: 6,
  top: -6,
  marginRight: 4
};

const TicketListItemCustom = ({ ticket, setTabOpen, groupActionButtons }) => {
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
  const { profile } = user;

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
    <Badge
      className={classes.Radiusdot}
      badgeContent={`${ticketUser}`}
      style={{
        ...chipBase,
        backgroundColor: alpha(theme.palette.primary.main, 0.12),
        color: theme.palette.primary.main
      }}
    />
  );
  const connectionChip = ticket.whatsappId && (
    <Badge
      className={classes.Radiusdot}
      badgeContent={`${whatsAppName}`}
      style={{
        ...chipBase,
        backgroundColor: theme.palette.action.hover,
        color: theme.palette.text.secondary,
        boxShadow: `inset 0 0 0 1px ${theme.palette.divider}`
      }}
    />
  );
  const queueChip = ticket.queue?.name !== null && (
    <Badge
      className={classes.Radiusdot}
      style={{
        ...chipBase,
        backgroundColor: ticket.queue?.color || "#7C7C7C",
        color: "white"
      }}
      badgeContent={ticket.queue?.name || "Sem fila"}
    />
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

  const renderTicketInfo = () => {
    if (ticketUser && ticket.status !== "pending") {
      return (
        <>
          {userChip}
          {connectionChip}
          {queueChip}
          {ticket.status === "open" &&
            closeAction({ position: "absolute", right: 0, top: -8 })}
          {profile === "admin" &&
            peekAction({ position: "absolute", right: 30, top: -8 })}
          {chatbotIcon}
        </>
      );
    }
    return (
      <>
        {connectionChip}
        {queueChip}
        {chatbotIcon}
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
        {profile === "admin" &&
          (groupActionButtons || !ticket.isGroup) &&
          peekAction({ position: "absolute", right: 0, top: -8 })}
      </>
    );
  };

  return (
    <div key={`ticket-${ticket.id}`} className={classes.ticketContainer}>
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
