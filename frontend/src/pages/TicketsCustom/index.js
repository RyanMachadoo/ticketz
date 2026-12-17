import React from "react";
import { useParams } from "react-router-dom";
import Paper from "@material-ui/core/Paper";
import { makeStyles, alpha } from "@material-ui/core/styles";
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

  return (
    <div className={classes.chatContainer}>
      <div className={classes.chatPapper}>
        <div className={`${classes.contactsWrapper} ${classes.leftPane}`}>
          <TicketsInbox />
        </div>
        <div className={`${classes.messagesWrapper} ${classes.rightPane}`}>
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
