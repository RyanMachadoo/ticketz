import React from "react";
import { useHistory, useLocation } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import { i18n } from "../../translate/i18n";

/**
 * Abas da área de Integrações (17/12/2026): uma entrada única no menu com
 * todas as integrações separadas por finalidade.
 */
export const INTEGRATION_TABS = [
  { key: "overview", to: "/integrations" },
  { key: "forms", to: "/integrations/forms" },
  { key: "sources", to: "/crm-sources" },
  { key: "webhooks", to: "/integrations/webhooks" },
  { key: "messages", to: "/messages-api" },
  { key: "tokens", to: "/integrations/tokens" }
];

const useStyles = makeStyles(theme => ({
  tabs: {
    minHeight: 40,
    marginBottom: theme.spacing(1.5),
    borderBottom: `1px solid ${theme.palette.divider}`,
    "& .MuiTab-root": {
      minHeight: 40,
      minWidth: 0,
      padding: theme.spacing(0.5, 2),
      textTransform: "none",
      fontWeight: 600
    }
  }
}));

const IntegrationsNav = () => {
  const classes = useStyles();
  const history = useHistory();
  const { pathname } = useLocation();
  const current =
    INTEGRATION_TABS.find(t => t.to === pathname) || INTEGRATION_TABS[0];

  return (
    <Tabs
      value={current.key}
      onChange={(e, key) =>
        history.push(INTEGRATION_TABS.find(t => t.key === key).to)
      }
      variant="scrollable"
      scrollButtons="auto"
      indicatorColor="primary"
      textColor="primary"
      className={classes.tabs}
      data-testid="integrations-nav"
    >
      {INTEGRATION_TABS.map(t => (
        <Tab
          key={t.key}
          value={t.key}
          label={i18n.t(`integrationsHub.tabs.${t.key}`)}
          data-testid={`integrations-tab-${t.key}`}
        />
      ))}
    </Tabs>
  );
};

export default IntegrationsNav;
