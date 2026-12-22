import React from "react";
import clsx from "clsx";
import { useParams } from "react-router-dom";
import Paper from "@material-ui/core/Paper";
import { makeStyles, alpha, useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import Typography from "@material-ui/core/Typography";
import ForumOutlinedIcon from "@material-ui/icons/ForumOutlined";

import TicketsInbox from "../../components/TicketsInbox";
import Ticket from "../../components/Ticket/";

import { i18n } from "../../translate/i18n";

const useStyles = makeStyles(theme => ({
  chatContainer: {
    flex: 1,
    height: `calc(100% - 48px)`,
    overflowY: "hidden",
    padding: theme.spacing(1.5),
    [theme.breakpoints.down("sm")]: { padding: 0 }
  },

  chatPapper: {
    display: "flex",
    height: "100%"
  },

  // Celular/tablet: um painel por vez. A lista continua montada (escondida)
  // para voltar na mesma pasta e na mesma altura.
  hidden: { display: "none !important" },
  singlePane: {
    "& $contactsWrapper, & $messagesWrapper": {
      flex: "1 1 100%",
      maxWidth: "100%"
    },
    "& .MuiPaper-root": { boxShadow: "none" },
    "& $leftPane > .MuiPaper-root, & $rightPane > .MuiPaper-root, & $rightPane > div > .MuiPaper-root":
      { borderRadius: 0, border: 0 }
  },

  // Dois painéis "flutuantes" (lista e conversa) com cantos arredondados.
  leftPane: {
    "& > .MuiPaper-root": {
      borderRadius: 16,
      overflow: "hidden",
      border: `1px solid ${theme.palette.divider}`,
      boxShadow: theme.shadows[1]
    }
  },
  rightPane: {
    "& > .MuiPaper-root, & > div > .MuiPaper-root": {
      borderRadius: 16,
      overflow: "hidden",
      border: `1px solid ${theme.palette.divider}`,
      boxShadow: theme.shadows[1]
    }
  },

  // Coluna das conversas (pastas + lista): a largura vem do próprio
  // componente (pastas abertas/fechadas), limitada a 62% da tela.
  contactsWrapper: {
    display: "flex",
    height: "100%",
    flexDirection: "column",
    overflowY: "hidden",
    flex: "0 1 auto",
    maxWidth: "62%",
    minWidth: 0,
    paddingRight: theme.spacing(0.75),
    [theme.breakpoints.down("sm")]: { paddingRight: 0 }
  },
  messagesWrapper: {
    overflow: "hidden",
    display: "flex",
    height: "100%",
    flexDirection: "column",
    flex: "1 1 0",
    minWidth: 0,
    paddingLeft: theme.spacing(0.75),
    [theme.breakpoints.down("sm")]: { paddingLeft: 0 }
  },
  welcomeMsg: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing(1.5),
    height: "100%",
    textAlign: "center",
    padding: theme.spacing(3),
    color: theme.palette.text.secondary,
    backgroundColor: theme.palette.background.paper
  },
  welcomeIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.1),
    animation: "tzScaleIn 400ms cubic-bezier(0, 0, 0.2, 1) both",
    "& svg": { fontSize: 34 }
  },
  welcomeTitle: {
    color: theme.palette.text.primary,
    fontWeight: 650,
    fontSize: "1.05rem"
  }
}));

const TicketsCustom = () => {
  const classes = useStyles();
  const { ticketId } = useParams();
  const theme = useTheme();
  const single = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });

  return (
    <div className={classes.chatContainer}>
      <div
        className={clsx(classes.chatPapper, single && classes.singlePane)}
        data-testid={single ? "tickets-single" : "tickets-split"}
      >
        <div
          className={clsx(
            classes.contactsWrapper,
            classes.leftPane,
            single && ticketId && classes.hidden
          )}
        >
          <TicketsInbox />
        </div>
        <div
          className={clsx(
            classes.messagesWrapper,
            classes.rightPane,
            single && !ticketId && classes.hidden
          )}
        >
          {ticketId ? (
            <>
              <Ticket />
            </>
          ) : (
            <Paper variant="outlined" className={classes.welcomeMsg}>
              <div className={classes.welcomeIcon}>
                <ForumOutlinedIcon />
              </div>
              <Typography className={classes.welcomeTitle}>
                {i18n.t("chat.noTicketMessage")}
              </Typography>
            </Paper>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketsCustom;
