import React from "react";

import { Card, IconButton, useMediaQuery } from "@material-ui/core";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import ArrowBackIcon from "@material-ui/icons/ArrowBack";
import { useHistory } from "react-router-dom";
import { i18n } from "../../translate/i18n";
import TicketHeaderSkeleton from "../TicketHeaderSkeleton";

const useStyles = makeStyles(theme => ({
  ticketHeader: {
    display: "flex",
    flex: "none",
    alignItems: "center",
    minHeight: 64,
    border: "none",
    borderBottom: `1px solid ${theme.palette.divider}`,
    borderRadius: 0,
    backgroundColor: theme.palette.background.paper,
    [theme.breakpoints.down("xs")]: { minHeight: 58, paddingLeft: 2 }
  },
  back: { flex: "none", padding: 10 }
}));

const TicketHeader = ({ loading, children, showBack }) => {
  const classes = useStyles();
  const history = useHistory();
  const theme = useTheme();
  // Celular/tablet: a conversa ocupa a tela; a seta volta para a lista.
  const single = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });

  return (
    <>
      {loading ? (
        <TicketHeaderSkeleton />
      ) : (
        <Card square className={classes.ticketHeader}>
          {showBack && single && (
            <IconButton
              className={classes.back}
              aria-label={i18n.t("inbox.back")}
              onClick={() => history.push("/tickets")}
              data-testid="ticket-back"
            >
              <ArrowBackIcon />
            </IconButton>
          )}
          {children}
        </Card>
      )}
    </>
  );
};

export default TicketHeader;
