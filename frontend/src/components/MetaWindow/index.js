import React, { useState } from "react";
import clsx from "clsx";

import { makeStyles, alpha } from "@material-ui/core/styles";
import Button from "@material-ui/core/Button";
import Tooltip from "@material-ui/core/Tooltip";
import AccessTimeIcon from "@material-ui/icons/AccessTime";
import LockOutlinedIcon from "@material-ui/icons/LockOutlined";

import { i18n } from "../../translate/i18n";
import {
  OFFICIAL_CHANNEL,
  formatLeft,
  windowLevel
} from "../../hooks/useMetaWindow";
import SendTemplateDialog from "./SendTemplateDialog";

/** Partes visuais da janela de 24h da Meta (22/12/2026). */

const tone = (theme, level) =>
  ({
    ok: theme.palette.success,
    warn: theme.palette.warning,
    urgent: theme.palette.error
  })[level] || { main: theme.palette.text.secondary };

const useStyles = makeStyles(theme => {
  const dark = theme.palette.type === "dark";
  const colors = level => {
    const c = tone(theme, level);
    return {
      color: dark ? c.light || c.main : c.dark || c.main,
      backgroundColor: alpha(c.main, dark ? 0.2 : 0.1)
    };
  };
  return {
    bar: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      width: "100%",
      padding: "5px 14px",
      fontSize: 12.5,
      fontWeight: 500,
      fontVariantNumeric: "tabular-nums",
      "& svg": { fontSize: 15, flex: "none" }
    },
    ok: colors("ok"),
    warn: colors("warn"),
    urgent: colors("urgent"),
    closed: {
      color: theme.palette.text.secondary,
      backgroundColor: theme.palette.action.hover
    },
    panel: {
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap: theme.spacing(1, 2),
      padding: theme.spacing(1.5, 2),
      borderTop: `1px solid ${theme.palette.divider}`,
      backgroundColor: theme.palette.background.paper,
      "& > svg": { color: theme.palette.text.secondary }
    },
    text: {
      flex: "1 1 220px",
      minWidth: 0,
      fontSize: 13,
      lineHeight: 1.4,
      color: theme.palette.text.secondary,
      "& strong": {
        display: "block",
        fontSize: 14,
        fontWeight: 650,
        color: theme.palette.text.primary
      }
    },
    action: { [theme.breakpoints.down("xs")]: { width: "100%" } },
    badge: {
      display: "inline-flex",
      alignItems: "center",
      gap: 3,
      flex: "none",
      height: 18,
      padding: "0 6px",
      borderRadius: 6,
      fontSize: 11,
      fontWeight: 700,
      lineHeight: 1,
      whiteSpace: "nowrap",
      "& svg": { fontSize: 12 }
    }
  };
});

/** Faixa acima do campo de mensagem, com o tempo que falta. */
export const MetaWindowBar = ({ metaWindow }) => {
  const classes = useStyles();
  if (!metaWindow.official || metaWindow.closed || !metaWindow.closesAt) {
    return null;
  }
  return (
    <div
      className={clsx(classes.bar, classes[metaWindow.level])}
      data-testid="meta-window-bar"
      data-level={metaWindow.level}
    >
      <AccessTimeIcon />
      <span>
        {i18n.t("metaWindow.left", {
          time: formatLeft(metaWindow.closesAt, metaWindow.now)
        })}
      </span>
    </div>
  );
};

/** Fica no lugar do campo de mensagem quando a janela fechou. */
export const MetaWindowClosed = ({ metaWindow, ticket }) => {
  const classes = useStyles();
  const [open, setOpen] = useState(false);
  const accepted = ticket.status === "open";
  const last = metaWindow.lastCustomerAt
    ? i18n.t("metaWindow.lastCustomer", {
        date: new Date(metaWindow.lastCustomerAt).toLocaleString([], {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit"
        }),
        interpolation: { escapeValue: false }
      })
    : i18n.t("metaWindow.neverSpoke");
  return (
    <div className={classes.panel} data-testid="meta-window-closed">
      <LockOutlinedIcon />
      <div className={classes.text}>
        <strong>{i18n.t("metaWindow.closedTitle")}</strong>
        {last}{" "}
        {i18n.t(accepted ? "metaWindow.closedHint" : "metaWindow.acceptFirst")}
      </div>
      {accepted && (
        <Button
          variant="contained"
          color="primary"
          className={classes.action}
          onClick={() => setOpen(true)}
          data-testid="open-template-dialog"
        >
          {i18n.t("metaWindow.sendTemplate")}
        </Button>
      )}
      {open && (
        <SendTemplateDialog ticket={ticket} onClose={() => setOpen(false)} />
      )}
    </div>
  );
};

/** Selo da lista: só aparece quando faltam menos de 4h ou já fechou. */
export const MetaWindowBadge = ({ ticket, now, style }) => {
  const classes = useStyles();
  if (
    ticket.status === "closed" ||
    ticket.metaWindowClosesAt === undefined ||
    (ticket.whatsapp?.channel && ticket.whatsapp.channel !== OFFICIAL_CHANNEL)
  ) {
    return null;
  }
  const level = windowLevel(ticket.metaWindowClosesAt, now);
  if (level === "ok") return null;
  const closed = level === "closed";
  const time = closed ? "" : formatLeft(ticket.metaWindowClosesAt, now);
  return (
    <Tooltip
      title={
        closed
          ? i18n.t("metaWindow.closedTitle")
          : i18n.t("metaWindow.left", { time })
      }
    >
      <span
        className={clsx(classes.badge, classes[level])}
        style={style}
        data-testid="meta-window-badge"
        data-level={level}
      >
        {closed ? <LockOutlinedIcon /> : <AccessTimeIcon />}
        {closed
          ? i18n.t("metaWindow.badgeClosed")
          : i18n.t("metaWindow.badgeLeft", { time })}
      </span>
    </Tooltip>
  );
};
