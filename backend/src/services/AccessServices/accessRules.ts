import { Request } from "express";
import { QueryTypes } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import {
  Access,
  can,
  canSeeAppointment,
  canSeeCampaign,
  canSeeContact,
  canSeeContactList,
  canSeeDeal,
  canSeeTask,
  canSeeTicket,
  isTeammate,
  sameCompany,
  seesAll
} from "./AccessService";

/**
 * Regras de acesso por rota (22/12/2026). Conferidas dentro do isAuth, antes
 * de qualquer controller, para a permissão valer no servidor e não só no menu.
 *
 *  - `any`: precisa de uma destas permissões (admin sempre tem);
 *  - `guards`: conferências sobre o registro (é da empresa? está no alcance?).
 *
 * Vale a PRIMEIRA regra que casar com o método e o endereço: as específicas
 * vêm antes. Rota sem regra continua como era (só login). Rota nova que mexe
 * com dado de cliente deve entrar aqui.
 */
type Guard = (a: Access, req: Request, params: Record<string, string>) => Promise<void>;

interface Rule {
  methods: string[] | null;
  path: string;
  any?: string[];
  guards?: Guard[];
}

const denied = () => new AppError("ERR_NO_PERMISSION", 403);

type Entity = { table: string; see: (a: Access, id: number) => Promise<boolean> };
const TICKET: Entity = { table: "Tickets", see: canSeeTicket };
const CONTACT: Entity = { table: "Contacts", see: canSeeContact };
const DEAL: Entity = { table: "CrmDeals", see: canSeeDeal };
const CAMPAIGN: Entity = { table: "Campaigns", see: canSeeCampaign };
const LIST: Entity = { table: "ContactLists", see: canSeeContactList };
const TASK: Entity = { table: "CrmTasks", see: canSeeTask };
const APPOINTMENT: Entity = { table: "Appointments", see: canSeeAppointment };
const own = (table: string): Entity => ({
  table,
  see: (a, id) => sameCompany(a, table, id)
});

/** 404 quando não existe (ou é de outra empresa); 403 quando está fora do alcance. */
async function check(a: Access, e: Entity, raw: any): Promise<void> {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new AppError("ERR_NOT_FOUND", 404);
  if (await e.see(a, id)) return;
  if (await sameCompany(a, e.table, id)) throw denied();
  throw new AppError("ERR_NOT_FOUND", 404);
}

const param =
  (name: string, e: Entity): Guard =>
  (a, _req, p) =>
    check(a, e, p[name]);
const present = (v: any) => v !== undefined && v !== null && v !== "";
const body =
  (name: string, e: Entity): Guard =>
  async (a, req) => {
    if (present(req.body?.[name])) await check(a, e, req.body[name]);
  };
const query =
  (name: string, e: Entity): Guard =>
  async (a, req) => {
    const v = req.query?.[name];
    if (present(v) && v !== "undefined" && v !== "null") await check(a, e, v);
  };

const one = async (sql: string, replacements: any): Promise<any> =>
  ((await sequelize.query(sql, {
    replacements,
    type: QueryTypes.SELECT
  })) as any[])[0];

const ticketByUuid: Guard = async (a, _req, p) => {
  if (!/^[0-9a-f-]{36}$/i.test(p.uuid)) throw new AppError("ERR_NOT_FOUND", 404);
  const row = await one(
    `SELECT id FROM "Tickets" WHERE uuid = :uuid AND "companyId" = :companyId`,
    { uuid: p.uuid, companyId: a.companyId }
  );
  await check(a, TICKET, row?.id);
};
const ticketByMessage: Guard = async (a, _req, p) => {
  const rows: any[] = await sequelize.query(
    `SELECT DISTINCT "ticketId" FROM "Messages" WHERE id = :id AND "companyId" = :companyId`,
    {
      replacements: { id: p.messageId, companyId: a.companyId },
      type: QueryTypes.SELECT
    }
  );
  if (!rows.length) throw new AppError("ERR_NOT_FOUND", 404);
  // eslint-disable-next-line no-restricted-syntax
  for (const r of rows) {
    // eslint-disable-next-line no-await-in-loop
    if (await canSeeTicket(a, r.ticketId)) return;
  }
  throw denied();
};
/** Observação: pela conversa ou pelo contato dela. */
const noteById: Guard = async (a, req, p) => {
  const row = await one(
    `SELECT "ticketId", "contactId" FROM "TicketNotes" WHERE id = :id`,
    { id: Number(p.id) || Number(req.body?.id) || 0 }
  );
  if (!row) throw new AppError("ERR_NOT_FOUND", 404);
  if (row.contactId) await check(a, CONTACT, row.contactId);
  else await check(a, TICKET, row.ticketId);
};
const listItem: Guard = async (a, _req, p) => {
  const row = await one(
    `SELECT "contactListId" FROM "ContactListItems" WHERE id = :id AND "companyId" = :companyId`,
    { id: Number(p.id) || 0, companyId: a.companyId }
  );
  await check(a, LIST, row?.contactListId);
};

/** Funil visível: quem é de setor só abre os funis do setor. */
export const visiblePipelines = (a: Access): number[] | null =>
  seesAll(a) || !a.pipelineIds.length ? null : a.pipelineIds;
const pipeline: Guard = async (a, _req, p) => {
  await check(a, own("CrmPipelines"), p.pipelineId);
  const allowed = visiblePipelines(a);
  if (allowed && !allowed.includes(Number(p.pipelineId))) throw denied();
};
/** Etapa/funil de destino do negócio também precisa ser visível. */
const dealTarget: Guard = async (a, req) => {
  const allowed = visiblePipelines(a);
  if (!allowed) return;
  let target = Number(req.body?.pipelineId) || 0;
  if (req.body?.stageId) {
    const row = await one(`SELECT "pipelineId" FROM "CrmStages" WHERE id = :id`, {
      id: Number(req.body.stageId) || 0
    });
    target = Number(row?.pipelineId) || target;
  }
  if (target && !allowed.includes(target)) throw denied();
};
/** Trocar o responsável exige "redistribuir", e só para gente do alcance. */
const dealOwner: Guard = async (a, req, p) => {
  const v = req.body?.userId;
  if (v === undefined) return;
  const next = Number(v) || null;
  if (!p.dealId) {
    if (!next || next === a.userId) return;
  } else {
    const row = await one(`SELECT "userId" FROM "CrmDeals" WHERE id = :id`, {
      id: Number(p.dealId)
    });
    if ((row?.userId || null) === next) return;
  }
  if (!can(a, "team.reassign")) throw denied();
  if (next && !isTeammate(a, next)) throw denied();
};
const ticketOwner: Guard = async (a, req) => {
  const next = Number(req.body?.userId) || null;
  if (!next || next === a.userId) return;
  if (!can(a, "team.reassign") || !isTeammate(a, next)) throw denied();
};

/** Campanha: conexão e lista precisam estar no alcance. */
const campaignTargets: Guard = async (a, req) => {
  const { whatsappId, contactListId } = req.body || {};
  if (present(whatsappId)) {
    await check(a, own("Whatsapps"), whatsappId);
    if (
      !a.admin &&
      a.scope === "sector" &&
      !a.whatsappIds.includes(Number(whatsappId))
    ) {
      throw denied();
    }
  }
  if (present(contactListId)) await check(a, LIST, contactListId);
};
/** Ajuste que vale para a empresa toda: não é do gerente de setor. */
const companyWide: Guard = async a => {
  if (!a.admin && a.scope === "sector") throw denied();
};
const superOnlyOtherCompany: Guard = async (a, req) => {
  if (!a.super && present(req.query?.companyId)) {
    if (Number(req.query.companyId) !== a.companyId) throw denied();
  }
};

const R = (
  methods: string,
  path: string,
  any?: string | string[] | null,
  ...guards: Guard[]
): Rule => ({
  methods: methods === "*" ? null : methods.split("|"),
  path,
  any: any ? ([] as string[]).concat(any) : undefined,
  guards
});

const RULES: Rule[] = [
  // ---- conversas e mensagens
  R("GET", "/tickets/u/:uuid", null, ticketByUuid),
  R("POST", "/tickets", null, body("contactId", CONTACT), ticketOwner),
  R("DELETE", "/tickets/:ticketId", "tickets.delete", param("ticketId", TICKET)),
  R("*", "/tickets/:ticketId", null, param("ticketId", TICKET)),
  R("*", "/tickets/:ticketId/:action", null, param("ticketId", TICKET)),
  R("*", "/ticket-tags/:ticketId", null, param("ticketId", TICKET)),
  R("*", "/ticket-tags/:ticketId/:tagId", null, param("ticketId", TICKET), param("tagId", own("Tags"))),
  R("POST", "/messages/forward", null, body("ticketId", TICKET), body("contactId", CONTACT)),
  R("POST", "/messages/edit/:messageId", null, ticketByMessage),
  R("POST", "/messages/react/:messageId", null, ticketByMessage),
  R("*", "/messages/:messageId/:action", null, ticketByMessage),
  R("DELETE", "/messages/:messageId", null, ticketByMessage),
  R("GET|POST", "/messages/:ticketId", null, param("ticketId", TICKET)),
  R("GET", "/ticket-notes", "settings.manage"),
  R("GET", "/ticket-notes/list", null, query("contactId", CONTACT), query("ticketId", TICKET)),
  R("POST", "/ticket-notes", null, body("contactId", CONTACT), body("ticketId", TICKET)),
  R("GET|PUT|DELETE", "/ticket-notes/:id", null, noteById),
  R("POST", "/tags/sync", null, body("contactId", CONTACT), body("ticketId", TICKET)),

  // ---- contatos
  R("*", "/contacts/import", "contacts.transfer"),
  R("*", "/contacts/importCsv", "contacts.transfer"),
  R("*", "/contacts/exportCsv", "contacts.transfer"),
  R("GET", "/contacts/list"),
  R("POST", "/contacts/findOrInsert"),
  R("DELETE", "/contacts/:contactId", "contacts.delete", param("contactId", CONTACT)),
  R("*", "/contacts/:contactId", null, param("contactId", CONTACT)),
  R("*", "/contacts/:contactId/:a", null, param("contactId", CONTACT)),
  R("*", "/contacts/:contactId/:a/:b", null, param("contactId", CONTACT)),
  R("POST", "/schedules", null, body("contactId", CONTACT)),
  R("*", "/schedules/:scheduleId", null, param("scheduleId", own("Schedules"))),
  R("*", "/quick-messages/list"),
  R("*", "/quick-messages/:id", null, param("id", own("QuickMessages"))),

  // ---- CRM
  R("GET", "/crm/pipelines"),
  R("GET", "/crm/pipelines/:pipelineId/board", null, pipeline),
  R("POST|PUT|DELETE", "/crm/pipelines", "pipelines.manage"),
  R("POST|PUT|DELETE", "/crm/pipelines/:x", "pipelines.manage"),
  R("POST|PUT|DELETE", "/crm/pipelines/:x/:y", "pipelines.manage"),
  R("POST|PUT|DELETE", "/crm/pipelines/:x/:y/:z", "pipelines.manage"),
  R("PUT|DELETE", "/crm/stages/:stageId", "pipelines.manage"),
  R("POST", "/crm/deals", null, body("contactId", CONTACT), body("ticketId", TICKET), dealTarget, dealOwner),
  R("DELETE", "/crm/deals/:dealId", "deals.delete", param("dealId", DEAL)),
  R("*", "/crm/deals/:dealId", null, param("dealId", DEAL), dealTarget, dealOwner),
  R("*", "/crm/deals/:dealId/:a", null, param("dealId", DEAL), dealTarget),
  R("*", "/crm/contacts/:contactId/:a", null, param("contactId", CONTACT)),
  R("GET", "/crm/tasks/counts"),
  R("POST", "/crm/tasks", null, body("contactId", CONTACT), body("dealId", DEAL)),
  R("*", "/crm/tasks/:taskId", null, param("taskId", TASK)),
  R("GET", "/crm/sources", ["integrations.manage", "contents.manage", "flows.manage"]),
  R("POST", "/crm/sources", "integrations.manage"),
  R("*", "/crm/sources/:x", "integrations.manage"),
  R("*", "/crm/sources/:x/:y", "integrations.manage"),

  // ---- carteira, visitas e agenda
  R("POST", "/wallet/transfer", "team.reassign"),
  R("PUT", "/wallet/contacts/:contactId/owner", "team.reassign", param("contactId", CONTACT), ticketOwner),
  R("GET", "/wallet/contacts/:contactId/owner", null, param("contactId", CONTACT)),
  R("GET", "/appointments/contact/:contactId", null, param("contactId", CONTACT)),
  R("GET", "/appointments/availability"),
  R("GET", "/appointments/settings"),
  R("*", "/appointments/types/:x", "agenda.configure"),
  R("*", "/appointments/types/service/test", "agenda.configure"),
  R("*", "/appointments/resources", "agenda.configure"),
  R("*", "/appointments/resources/:x", "agenda.configure"),
  R("POST", "/appointments", null, body("contactId", CONTACT)),
  R("*", "/appointments/:id", null, param("id", APPOINTMENT)),
  R("*", "/appointments/:id/:a", null, param("id", APPOINTMENT)),

  // ---- campanhas
  R("GET", "/campaigns/list", "campaigns.manage"),
  R("GET", "/campaigns", "campaigns.manage"),
  R("POST", "/campaigns", "campaigns.manage", campaignTargets),
  R("*", "/campaigns/:id", "campaigns.manage", param("id", CAMPAIGN), campaignTargets),
  R("*", "/campaigns/:id/:a", "campaigns.manage", param("id", CAMPAIGN)),
  R("*", "/campaigns/:id/:a/:b", "campaigns.manage", param("id", CAMPAIGN)),
  R("GET", "/campaign-settings", "campaigns.manage"),
  R("POST", "/campaign-settings", "campaigns.manage", companyWide),
  R("GET|POST", "/contact-lists", "campaigns.manage"),
  R("GET", "/contact-lists/list", "campaigns.manage"),
  R("*", "/contact-lists/:id", "campaigns.manage", param("id", LIST)),
  R("*", "/contact-lists/:id/:a", "campaigns.manage", param("id", LIST)),
  R("GET", "/contact-list-items/list", "campaigns.manage", query("contactListId", LIST)),
  R("GET", "/contact-list-items", "campaigns.manage", query("contactListId", LIST)),
  R("POST", "/contact-list-items", "campaigns.manage", body("contactListId", LIST)),
  R("*", "/contact-list-items/:id", "campaigns.manage", listItem),

  // ---- conteúdos e fluxos (ver é de todos; mexer, não)
  R("POST|PUT|DELETE", "/content-categories", "contents.manage"),
  R("POST|PUT|DELETE", "/content-categories/:x", "contents.manage"),
  R("PUT", "/content-settings", "contents.manage"),
  R("POST", "/contents", "contents.manage"),
  R("POST", "/contents/audience/preview", "contents.manage"),
  R("PUT|DELETE", "/contents/:x", "contents.manage"),
  R("*", "/contents/:x/:y", "contents.manage"),
  R("POST", "/flows/events"),
  R("GET", "/flows/manual"),
  R("GET", "/flows/metrics", ["reports.view", "flows.manage"], companyWide),
  R("GET", "/flows/:x/metrics", ["reports.view", "flows.manage"], companyWide),
  R("*", "/flows/runs/:x", "flows.manage"),
  R("*", "/flows/runs/:x/:y", "flows.manage"),
  R("GET", "/flows/:x/runs", "flows.manage"),
  R("POST", "/flows/:x/start", null, body("contactId", CONTACT)),
  R("POST", "/flows", "flows.manage"),
  R("PUT|DELETE", "/flows/:x", "flows.manage"),
  R("POST", "/flows/:x/:y", "flows.manage"),
  R("GET", "/automations/journeys", "flows.manage"),
  R("PUT", "/automations/:x/:id", "flows.manage"),

  // ---- IA
  R("GET", "/ai-agents", ["ai.manage", "flows.manage", "connections.manage"]),
  R("*", "/ai-agents-traces", "ai.manage"),
  R("*", "/ai-agents-traces/:x", "ai.manage"),
  R("*", "/ai-agents", "ai.manage"),
  R("*", "/ai-agents/:x", "ai.manage"),
  R("*", "/ai-agents/:x/:y", "ai.manage"),
  R("*", "/ai-agents/:x/:y/:z", "ai.manage"),
  R("GET", "/ai-control/state"),
  R("*", "/ai-control", "ai.manage"),
  R("*", "/ai-control/:x", "ai.manage"),
  R("*", "/ai-control/:x/:y", "ai.manage"),
  R("*", "/followup/contacts/:contactId", null, param("contactId", CONTACT)),
  R("*", "/followup/:x", "ai.manage"),
  R("*", "/followup/:x/:y", "ai.manage"),
  R("*", "/followup/:x/:y/:z", "ai.manage"),

  // ---- relatórios e custos
  R("GET", "/dashboard/:x", "reports.view"),
  R("GET", "/delivery-reports", "reports.view"),
  R("GET", "/delivery-reports/:x", "reports.view"),
  R("GET", "/ctwa/:x", "reports.view"),
  R("GET", "/wa-usage", ["costs.view", "connections.manage"]),
  R("*", "/wa-usage/:x", "connections.manage"),
  R("*", "/wa-usage/:x/:y", "connections.manage"),

  // ---- equipe e administração
  R("GET", "/users/list", null, superOnlyOtherCompany),
  R("POST|DELETE", "/users", "users.manage"),
  R("DELETE", "/users/:userId", "users.manage"),
  R("GET", "/queue", null, superOnlyOtherCompany),
  R("POST", "/queue", "queues.manage"),
  R("GET", "/queue/:queueId", null, param("queueId", own("Queues"))),
  R("PUT|DELETE", "/queue/:queueId", "queues.manage"),
  R("*", "/queue/:queueId/:a", "queues.manage"),
  R("*", "/queue-options", "queues.manage"),
  R("*", "/queue-options/:x", "queues.manage"),
  R("*", "/queue-options/:x/:y", "queues.manage"),
  R("GET", "/lead-forms/events", ["integrations.manage", "flows.manage"]),
  R("*", "/lead-forms", "integrations.manage"),
  R("*", "/lead-forms/:x", "integrations.manage"),
  R("*", "/lead-forms/:x/:y", "integrations.manage"),
  R("*", "/api-tokens", "integrations.manage"),
  R("*", "/api-tokens/:x", "integrations.manage"),
  R("*", "/webhooks", "integrations.manage"),
  R("*", "/webhooks/:x", "integrations.manage"),
  R("*", "/webhooks/:x/:y", "integrations.manage"),
  R("GET", "/wa-api/:whatsappId/templates", [
    "campaigns.manage",
    "contents.manage",
    "flows.manage",
    "ai.manage",
    "agenda.configure",
    "connections.manage"
  ]),
  R("GET", "/whatsapp"),
  R("*", "/whatsapp", "connections.manage"),
  R("*", "/whatsapp/:x", "connections.manage"),
  R("*", "/whatsapp/:x/:y", "connections.manage"),
  R("*", "/whatsappsession/:x", "connections.manage"),
  R("*", "/whatsappsession/:x/:y", "connections.manage"),
  R("*", "/wavoip/:x", "connections.manage"),
  R("GET", "/settings", "settings.manage"),
  R("PUT", "/settings/:x", "settings.manage"),
  R("PUT", "/companies/:id/schedules", "settings.manage"),
  R("GET|PUT", "/invoices", "settings.manage"),
  R("GET|PUT", "/invoices/:x", "settings.manage"),
  R("GET", "/access/catalog", "users.manage"),
  R("GET", "/access/roles", "users.manage"),
  R("GET", "/access/sectors", "users.manage")
];

interface Compiled extends Rule {
  regex: RegExp;
  names: string[];
}

const COMPILED: Compiled[] = RULES.map(rule => {
  const names: string[] = [];
  const source = rule.path.replace(/:(\w+)/g, (_m, name) => {
    names.push(name);
    return "([^/]+)";
  });
  return { ...rule, names, regex: new RegExp(`^${source}/?$`, "i") };
});

const decode = (v: string): string => {
  try {
    return decodeURIComponent(v);
  } catch (e) {
    return v;
  }
};

/**
 * Confere a rota. Devolve true quando a permissão foi dada pelo perfil (o
 * isAdmin e os controllers usam isso para deixar passar quem não é admin).
 */
export async function authorizeRoute(a: Access, req: Request): Promise<boolean> {
  const path = `${req.baseUrl || ""}${req.path}`;
  const method = req.method.toUpperCase() === "PATCH" ? "PUT" : req.method.toUpperCase();
  const rule = COMPILED.find(
    r => (!r.methods || r.methods.includes(method)) && r.regex.test(path)
  );
  if (!rule) return false;
  if (rule.any && !can(a, ...rule.any)) throw denied();
  const values = rule.regex.exec(path).slice(1).map(decode);
  const params = rule.names.reduce(
    (acc, name, i) => ({ ...acc, [name]: values[i] }),
    {} as Record<string, string>
  );
  // eslint-disable-next-line no-restricted-syntax
  for (const guard of rule.guards || []) {
    // eslint-disable-next-line no-await-in-loop
    await guard(a, req, params);
  }
  return !!rule.any;
}
