import React, { useContext, useState } from "react";
import { useHistory } from "react-router-dom";
import { makeStyles, alpha } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import Chip from "@material-ui/core/Chip";
import Collapse from "@material-ui/core/Collapse";
import IconButton from "@material-ui/core/IconButton";
import Tooltip from "@material-ui/core/Tooltip";
import FileCopyOutlinedIcon from "@material-ui/icons/FileCopyOutlined";
import ArrowForwardIcon from "@material-ui/icons/ArrowForward";
import CallReceivedIcon from "@material-ui/icons/CallReceived";
import CallMadeIcon from "@material-ui/icons/CallMade";
import { toast } from "react-toastify";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";
import IntegrationsNav from "../../components/IntegrationsNav";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";
import { getBackendURL } from "../../services/config";
import { i18n } from "../../translate/i18n";

/**
 * Integrações — visão geral (17/12/2026): o que entra, o que sai, para que
 * serve cada endpoint e como ele se autentica.
 */

const t = (k, o) =>
  i18n.t(`integrationsHub.${k}`, {
    ...o,
    interpolation: { escapeValue: false }
  });

const useStyles = makeStyles(theme => ({
  page: {
    flex: 1,
    overflowY: "auto",
    paddingBottom: theme.spacing(3),
    ...theme.scrollbarStyles
  },
  intro: { marginBottom: theme.spacing(2), maxWidth: 900 },
  sectionTitle: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    margin: theme.spacing(2, 0, 1),
    fontWeight: 700,
    fontSize: 15,
    "& svg": { fontSize: 20, color: theme.palette.primary.main }
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: theme.spacing(1.5)
  },
  card: {
    padding: theme.spacing(2),
    borderRadius: 14,
    display: "flex",
    flexDirection: "column",
    gap: 8
  },
  cardTitle: { fontWeight: 700, fontSize: 15 },
  legacy: { opacity: 0.75 },
  label: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: theme.palette.text.secondary
  },
  endpoint: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontFamily: "monospace",
    fontSize: 12.5,
    wordBreak: "break-all"
  },
  method: {
    height: 20,
    fontSize: 10.5,
    fontWeight: 700,
    fontFamily: "monospace"
  },
  code: {
    position: "relative",
    margin: 0,
    padding: theme.spacing(1.25),
    paddingRight: 40,
    borderRadius: 8,
    fontSize: 11.5,
    lineHeight: 1.5,
    whiteSpace: "pre-wrap",
    wordBreak: "break-all",
    backgroundColor: alpha(theme.palette.text.primary, 0.05),
    border: `1px solid ${theme.palette.divider}`
  },
  copyBtn: { position: "absolute", top: 4, right: 4 },
  actions: {
    marginTop: "auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 4
  }
}));

const METHOD_COLORS = {
  GET: "#0E7490",
  POST: "#15803D",
  PUT: "#B45309",
  DELETE: "#B91C1C"
};

const buildCards = base => ({
  inbound: [
    {
      key: "forms",
      to: "/integrations/forms",
      endpoints: [["POST", `${base}/public/forms/{chave}`]],
      example: `curl -X POST ${base}/public/forms/{chave} \\\n  -H "Content-Type: application/json" \\\n  -d '{"nome":"Maria","telefone":"16 99999-9999","email":"maria@email.com","modelo":"T-Cross","utm_source":"google"}'`
    },
    {
      key: "sources",
      to: "/crm-sources",
      endpoints: [
        ["POST", `${base}/integrations/records`],
        ["POST", `${base}/integrations/records/remove`],
        ["POST", `${base}/integrations/events`],
        ["GET", `${base}/integrations/ping`]
      ],
      example: `curl -X POST ${base}/integrations/records \\\n  -H "Authorization: Bearer <token da fonte>" \\\n  -H "Content-Type: application/json" \\\n  -d '{"registros":[{"tipo":"os","id":"OS-123","numero":"5516999999999","status":"Encerrada","evento":"os_encerrada"}]}'`
    },
    {
      key: "flows",
      to: "/integrations/tokens",
      endpoints: [["POST", `${base}/flows/events`]],
      example: `curl -X POST ${base}/flows/events \\\n  -H "Authorization: Bearer <token de API: Eventos de fluxo>" \\\n  -H "Content-Type: application/json" \\\n  -d '{"evento":"os_encerrada","numero":"5516999999999","nome":"Maria","extra":{"loja":"Franca"}}'`
    },
    {
      key: "messages",
      to: "/messages-api",
      endpoints: [["POST", `${base}/api/messages/send`]],
      example: `curl -X POST "${base}/api/messages/send?whatsappId=<id da conexão>" \\\n  -H "Authorization: Bearer <token de API: Envio de mensagens>" \\\n  -H "Content-Type: application/json" \\\n  -d '{"number":"5516999999999","body":"Seu veículo está pronto!"}'`
    },
    {
      key: "contacts",
      to: "/integrations/tokens",
      endpoints: [
        ["GET", `${base}/contacts`],
        ["POST", `${base}/contacts`],
        ["PUT", `${base}/contacts/{id}`]
      ],
      example: `curl "${base}/contacts?searchParam=maria" \\\n  -H "Authorization: Bearer <token de API: Contatos>"`
    },
    {
      key: "whatsapp",
      to: "/connections",
      endpoints: [["POST", `${base}/webhooks/evohub/{id da conexão}`]]
    },
    {
      key: "legacy",
      legacy: true,
      endpoints: [["POST", `${base}/automations/trigger`]]
    }
  ],
  outbound: [
    {
      key: "webhooks",
      to: "/integrations/webhooks",
      endpoints: [["POST", t("cards.webhooks.endpoint")]]
    },
    {
      key: "flowHttp",
      to: "/flows",
      endpoints: [["POST", t("cards.flowHttp.endpoint")]]
    }
  ]
});

const Card = ({ card, classes }) => {
  const history = useHistory();
  const [open, setOpen] = useState(false);
  const copy = text => {
    try {
      navigator.clipboard.writeText(text);
      toast.success(t("copied"));
    } catch {
      // sem área de transferência: o usuário copia manualmente
    }
  };
  const k = `cards.${card.key}`;
  return (
    <Paper
      variant="outlined"
      className={`${classes.card} ${card.legacy ? classes.legacy : ""}`}
      data-testid={`hub-card-${card.key}`}
    >
      <Typography className={classes.cardTitle}>
        {t(`${k}.title`)}
        {card.legacy && (
          <Chip
            size="small"
            label={t("legacy")}
            style={{ marginLeft: 8, height: 20 }}
          />
        )}
      </Typography>
      <Typography variant="body2">{t(`${k}.purpose`)}</Typography>

      <div>
        <div className={classes.label}>{t("who")}</div>
        <Typography variant="body2" color="textSecondary">
          {t(`${k}.who`)}
        </Typography>
      </div>

      <div>
        <div className={classes.label}>{t("endpoints")}</div>
        {card.endpoints.map(([method, url]) => (
          <div key={`${method}${url}`} className={classes.endpoint}>
            <Chip
              size="small"
              label={method}
              className={classes.method}
              style={{ backgroundColor: METHOD_COLORS[method], color: "#fff" }}
            />
            <span>{url}</span>
          </div>
        ))}
      </div>

      <div>
        <div className={classes.label}>{t("auth")}</div>
        <Typography variant="body2" color="textSecondary">
          {t(`${k}.auth`)}
        </Typography>
      </div>

      {card.example && (
        <Collapse in={open}>
          <pre className={classes.code}>
            {card.example}
            <Tooltip title={t("copy")}>
              <IconButton
                size="small"
                className={classes.copyBtn}
                onClick={() => copy(card.example)}
              >
                <FileCopyOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </pre>
        </Collapse>
      )}

      <div className={classes.actions}>
        {card.example ? (
          <Button
            size="small"
            onClick={() => setOpen(v => !v)}
            data-testid={`hub-example-${card.key}`}
          >
            {open ? t("hideExample") : t("showExample")}
          </Button>
        ) : (
          <span />
        )}
        {card.to && (
          <Button
            size="small"
            color="primary"
            endIcon={<ArrowForwardIcon />}
            onClick={() => history.push(card.to)}
            data-testid={`hub-open-${card.key}`}
          >
            {t(`${k}.action`)}
          </Button>
        )}
      </div>
    </Paper>
  );
};

const IntegrationsHub = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const base = getBackendURL().replace(/\/$/, "");
  const cards = buildCards(base);

  if (!can(user, "integrations.manage")) {
    return (
      <MainContainer>
        <Typography color="textSecondary" style={{ padding: 16 }}>
          {t("adminOnly")}
        </Typography>
      </MainContainer>
    );
  }

  return (
    <MainContainer>
      <MainHeader>
        <Title>{t("title")}</Title>
      </MainHeader>
      <IntegrationsNav />
      <div className={classes.page}>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.intro}
        >
          {t("intro")}
        </Typography>

        <div className={classes.sectionTitle}>
          <CallReceivedIcon />
          {t("inbound")}
        </div>
        <div className={classes.grid}>
          {cards.inbound.map(c => (
            <Card key={c.key} card={c} classes={classes} />
          ))}
        </div>

        <div className={classes.sectionTitle}>
          <CallMadeIcon />
          {t("outbound")}
        </div>
        <div className={classes.grid}>
          {cards.outbound.map(c => (
            <Card key={c.key} card={c} classes={classes} />
          ))}
        </div>
      </div>
    </MainContainer>
  );
};

export default IntegrationsHub;
