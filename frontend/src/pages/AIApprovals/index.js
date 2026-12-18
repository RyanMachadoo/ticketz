import React, { useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import { Tab, Tabs, Typography } from "@material-ui/core";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";
import AgentApprovals from "../../components/AgentApprovals";
import { i18n } from "../../translate/i18n";

/** Aprovações da IA (18/12/2026): ações sensíveis esperando uma pessoa. */
const useStyles = makeStyles(theme => ({
  body: { flex: 1, overflowY: "auto", ...theme.scrollbarStyles },
  tabs: {
    marginBottom: theme.spacing(1.5),
    "& .MuiTab-root": { textTransform: "none", fontWeight: 600 }
  }
}));

const AIApprovals = () => {
  const classes = useStyles();
  const [tab, setTab] = useState("pending");
  return (
    <MainContainer>
      <MainHeader>
        <Title>{i18n.t("aiApprovals.title")}</Title>
      </MainHeader>
      <Typography
        variant="body2"
        color="textSecondary"
        style={{ marginBottom: 8, maxWidth: 900 }}
      >
        {i18n.t("aiApprovals.hint")}
      </Typography>
      <Tabs
        value={tab}
        onChange={(e, v) => setTab(v)}
        indicatorColor="primary"
        textColor="primary"
        className={classes.tabs}
      >
        <Tab
          value="pending"
          label={i18n.t("aiApprovals.tabs.pending")}
          data-testid="approvals-tab-pending"
        />
        <Tab
          value="all"
          label={i18n.t("aiApprovals.tabs.history")}
          data-testid="approvals-tab-all"
        />
      </Tabs>
      <div className={classes.body}>
        <AgentApprovals key={tab} status={tab} />
      </div>
    </MainContainer>
  );
};

export default AIApprovals;
