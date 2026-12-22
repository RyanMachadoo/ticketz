/**
 * Acesso do usuário na tela (22/12/2026). Quem decide de verdade é o servidor;
 * aqui só escondemos o que ele recusaria.
 *
 * `user.access` vem do login: { roleKey, roleName, scope, permissions, ... }.
 */
export const can = (user, ...permissions) =>
  user?.profile === "admin" ||
  permissions.some(p => user?.access?.permissions?.includes(p));

/** Acompanha mais gente além dele mesmo (setor ou empresa toda). */
export const seesTeam = user =>
  user?.profile === "admin" ||
  ["sector", "company"].includes(user?.access?.scope);

const admin = user => user?.profile === "admin";
const campaigns = user => can(user, "campaigns.manage");
const reports = user => can(user, "reports.view");
const ai = user => can(user, "ai.manage");
const integrations = user => can(user, "integrations.manage");
const connections = user => can(user, "connections.manage");

/** Quem abre cada tela. Fora da lista: qualquer usuário. */
const PAGES = {
  "/": reports,
  "/delivery-reports": reports,
  "/ctwa-report": reports,
  "/wa-usage": user => can(user, "costs.view", "connections.manage"),
  "/ai-traces": ai,
  "/ai-control": ai,
  "/ai-agents": ai,
  "/ai-agents/:agentId": ai,
  "/followup": ai,
  "/campaigns": campaigns,
  "/campaign/:campaignId/report": campaigns,
  "/contact-lists": campaigns,
  "/contact-lists/:contactListId/contacts": campaigns,
  // vale para a empresa toda: não é do gerente de um setor
  "/campaigns-config": user =>
    admin(user) || (campaigns(user) && user?.access?.scope !== "sector"),
  "/connections": connections,
  "/wa-api": connections,
  "/queues": user => can(user, "queues.manage"),
  "/users": user => can(user, "users.manage"),
  "/access": admin,
  "/integrations": integrations,
  "/integrations/forms": integrations,
  "/integrations/webhooks": integrations,
  "/integrations/tokens": integrations,
  "/crm-sources": integrations,
  "/messages-api": integrations,
  "/financeiro": user => can(user, "settings.manage"),
  "/settings": user => can(user, "settings.manage"),
  "/announcements": user => admin(user) && !!user?.super
};

export const canOpen = (user, path) => !PAGES[path] || PAGES[path](user);
