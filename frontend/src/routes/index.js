import React, { useEffect, useState } from "react";
import { BrowserRouter, Switch } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import LoggedInLayout from "../layout";
import Dashboard from "../pages/Dashboard/";
import TicketResponsiveContainer from "../pages/TicketResponsiveContainer";
import Signup from "../pages/Signup/";
import Login from "../pages/Login/";
import Connections from "../pages/Connections/";
import SettingsCustom from "../pages/SettingsCustom/";
import Financeiro from "../pages/Financeiro/";
import Users from "../pages/Users";
import AccessControl from "../pages/AccessControl";
import Contacts from "../pages/Contacts/";
import Queues from "../pages/Queues/";
import Tags from "../pages/Tags/";
import MessagesAPI from "../pages/MessagesAPI/";
import WhatsappTemplates from "../pages/WhatsappTemplates/";
import Integrations from "../pages/Integrations/";
import Crm from "../pages/Crm/";
import Flows from "../pages/Flows/";
import FlowEditor from "../pages/FlowEditor/";
import CrmMetrics from "../pages/CrmMetrics/";
import CrmSources from "../pages/CrmSources/";
import IntegrationsHub from "../pages/IntegrationsHub/";
import LeadForms from "../pages/LeadForms/";
import ApiTokens from "../pages/ApiTokens/";
import CrmTasks from "../pages/CrmTasks/";
import AIApprovals from "../pages/AIApprovals/";
import FollowUp from "../pages/FollowUp/";
import AIControl from "../pages/AIControl/";
import Agenda from "../pages/Agenda/";
import Contents from "../pages/Contents/";
import DeliveryReports from "../pages/DeliveryReports/";
import Wallet from "../pages/Wallet/";
import Visits from "../pages/Visits/";
import WaUsage from "../pages/WaUsage/";
import AIAgents from "../pages/AIAgents/";
import AgentBuilder from "../pages/AgentBuilder";
import AITraces from "../pages/AITraces/";
import CtwaReport from "../pages/CtwaReport/";
import Helps from "../pages/Helps/";
import ContactLists from "../pages/ContactLists/";
import ContactListItems from "../pages/ContactListItems/";
// import Companies from "../pages/Companies/";
import QuickMessages from "../pages/QuickMessages/";
import { AuthProvider } from "../context/Auth/AuthContext";
import { TicketsContextProvider } from "../context/Tickets/TicketsContext";
import { WhatsAppsProvider } from "../context/WhatsApp/WhatsAppsContext";
import Route from "./Route";
import Schedules from "../pages/Schedules";
import Campaigns from "../pages/Campaigns";
import CampaignsConfig from "../pages/CampaignsConfig";
import CampaignReport from "../pages/CampaignReport";
import Annoucements from "../pages/Annoucements";
import Chat from "../pages/Chat";
import ToDoList from "../pages/ToDoList/";
import Subscription from "../pages/Subscription/";

const Routes = () => {
  const [showCampaigns, setShowCampaigns] = useState(false);

  useEffect(() => {
    const cshow = localStorage.getItem("cshow");
    if (cshow !== undefined) {
      setShowCampaigns(true);
    }
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <TicketsContextProvider>
          <Switch>
            <Route exact path="/login" component={Login} />
            <Route exact path="/signup" component={Signup} />
            {/* <Route exact path="/create-company" component={Companies} /> */}
            <WhatsAppsProvider>
              <LoggedInLayout>
                <Route exact path="/" component={Dashboard} isPrivate />
                <Route
                  exact
                  path="/tickets/:ticketId?"
                  component={TicketResponsiveContainer}
                  isPrivate
                />
                <Route
                  exact
                  path="/connections"
                  component={Connections}
                  isPrivate
                />
                <Route
                  exact
                  path="/quick-messages"
                  component={QuickMessages}
                  isPrivate
                />
                <Route
                  exact
                  path="/schedules"
                  component={Schedules}
                  isPrivate
                />
                <Route exact path="/todolist" component={ToDoList} isPrivate />
                <Route exact path="/tasks" component={CrmTasks} isPrivate />
                <Route
                  exact
                  path="/ai-approvals"
                  component={AIApprovals}
                  isPrivate
                />
                <Route exact path="/followup" component={FollowUp} isPrivate />
                <Route exact path="/agenda" component={Agenda} isPrivate />
                <Route
                  exact
                  path="/ai-control"
                  component={AIControl}
                  isPrivate
                />
                <Route exact path="/tags" component={Tags} isPrivate />
                <Route exact path="/contacts" component={Contacts} isPrivate />
                <Route exact path="/helps" component={Helps} isPrivate />
                <Route exact path="/users" component={Users} isPrivate />
                <Route
                  exact
                  path="/access"
                  component={AccessControl}
                  isPrivate
                />
                <Route
                  exact
                  path="/messages-api"
                  component={MessagesAPI}
                  isPrivate
                />
                <Route
                  exact
                  path="/wa-api"
                  component={WhatsappTemplates}
                  isPrivate
                />
                <Route
                  exact
                  path="/integrations"
                  component={IntegrationsHub}
                  isPrivate
                />
                <Route
                  exact
                  path="/integrations/forms"
                  component={LeadForms}
                  isPrivate
                />
                <Route
                  exact
                  path="/integrations/webhooks"
                  component={Integrations}
                  isPrivate
                />
                <Route
                  exact
                  path="/integrations/tokens"
                  component={ApiTokens}
                  isPrivate
                />
                <Route exact path="/crm" component={Crm} isPrivate />
                <Route exact path="/flows" component={Flows} isPrivate />
                <Route
                  exact
                  path="/crm-metrics"
                  component={CrmMetrics}
                  isPrivate
                />
                <Route
                  exact
                  path="/crm-sources"
                  component={CrmSources}
                  isPrivate
                />
                <Route exact path="/wallet" component={Wallet} isPrivate />
                <Route exact path="/visits" component={Visits} isPrivate />
                <Route
                  exact
                  path="/delivery-reports"
                  component={DeliveryReports}
                  isPrivate
                />
                <Route
                  exact
                  path="/contents"
                  component={Contents}
                  isPrivate
                />
                <Route
                  exact
                  path="/flows/:flowId"
                  component={FlowEditor}
                  isPrivate
                />
                <Route
                  exact
                  path="/wa-usage"
                  component={WaUsage}
                  isPrivate
                />
                <Route
                  exact
                  path="/ai-agents"
                  component={AIAgents}
                  isPrivate
                />
                <Route
                  exact
                  path="/ai-agents/:agentId"
                  component={AgentBuilder}
                  isPrivate
                />
                <Route
                  exact
                  path="/ai-traces"
                  component={AITraces}
                  isPrivate
                />
                <Route
                  exact
                  path="/ctwa-report"
                  component={CtwaReport}
                  isPrivate
                />
                <Route
                  exact
                  path="/settings"
                  component={SettingsCustom}
                  isPrivate
                />
                <Route
                  exact
                  path="/financeiro"
                  component={Financeiro}
                  isPrivate
                />
                <Route exact path="/queues" component={Queues} isPrivate />
                <Route
                  exact
                  path="/announcements"
                  component={Annoucements}
                  isPrivate
                />
                <Route
                  exact
                  path="/subscription"
                  component={Subscription}
                  isPrivate
                />

                <Route exact path="/chats/:id?" component={Chat} isPrivate />
                {showCampaigns && (
                  <>
                    <Route
                      exact
                      path="/contact-lists"
                      component={ContactLists}
                      isPrivate
                    />
                    <Route
                      exact
                      path="/contact-lists/:contactListId/contacts"
                      component={ContactListItems}
                      isPrivate
                    />
                    <Route
                      exact
                      path="/campaigns"
                      component={Campaigns}
                      isPrivate
                    />
                    <Route
                      exact
                      path="/campaign/:campaignId/report"
                      component={CampaignReport}
                      isPrivate
                    />
                    <Route
                      exact
                      path="/campaigns-config"
                      component={CampaignsConfig}
                      isPrivate
                    />
                  </>
                )}
              </LoggedInLayout>
            </WhatsAppsProvider>
          </Switch>
          <ToastContainer autoClose={3000} />
        </TicketsContextProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default Routes;
