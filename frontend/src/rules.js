import { can, seesTeam } from "./helpers/access";

/** Ações usadas pelo componente <Can perform="..."> e quem pode fazê-las. */
const rules = {
  "drawer-admin-items:view": user => user?.profile === "admin",
  "tickets-manager:showall": seesTeam,
  "user-modal:editProfile": user => can(user, "users.manage"),
  "user-modal:editQueues": user => can(user, "users.manage"),
  "ticket-options:deleteTicket": user => can(user, "tickets.delete"),
  "contacts-page:deleteContact": user => can(user, "contacts.delete"),
  "contact-list:deleteItem": user => can(user, "campaigns.manage"),
  "connections-page:actionButtons": user => can(user, "connections.manage"),
  "connections-page:addConnection": user => can(user, "connections.manage"),
  "connections-page:editOrDeleteConnection": user =>
    can(user, "connections.manage")
};

export default rules;
