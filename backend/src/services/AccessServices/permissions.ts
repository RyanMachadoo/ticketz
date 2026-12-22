/**
 * Catálogo de permissões e perfis prontos (22/12/2026, validado com o Ryan).
 *
 * O perfil tem duas partes:
 *  - ALCANCE (scope): de quem ele vê conversas, clientes, negócios, agenda,
 *    tarefas e métricas — só os dele, os setores dele ou a empresa toda;
 *  - PERMISSÕES: o que ele pode fazer além do uso normal.
 *
 * O admin tem tudo, sempre.
 */
export type Scope = "own" | "sector" | "company";
export const SCOPES: Scope[] = ["own", "sector", "company"];

export const PERMISSION_GROUPS = [
  {
    key: "team",
    permissions: ["team.reassign", "users.manage", "ai.approvals"]
  },
  {
    key: "customers",
    permissions: [
      "contacts.transfer",
      "contacts.delete",
      "tickets.delete",
      "deals.delete"
    ]
  },
  {
    key: "marketing",
    permissions: ["campaigns.manage", "contents.manage", "flows.manage"]
  },
  { key: "reports", permissions: ["reports.view", "costs.view"] },
  {
    key: "setup",
    permissions: [
      "agenda.configure",
      "pipelines.manage",
      "queues.manage",
      "ai.manage",
      "integrations.manage",
      "connections.manage",
      "settings.manage"
    ]
  }
] as const;

export const ALL_PERMISSIONS: string[] = PERMISSION_GROUPS.reduce(
  (acc: string[], g) => [...acc, ...g.permissions],
  []
);

export interface DefaultRole {
  key: string;
  name: string;
  scope: Scope;
  permissions: string[];
}

export const DEFAULT_ROLES: DefaultRole[] = [
  {
    key: "admin",
    name: "Administrador",
    scope: "company",
    permissions: ALL_PERMISSIONS
  },
  {
    key: "manager",
    name: "Gerente",
    scope: "sector",
    permissions: [
      "team.reassign",
      "users.manage",
      "ai.approvals",
      "campaigns.manage",
      "reports.view"
    ]
  },
  { key: "seller", name: "Vendedor", scope: "own", permissions: [] },
  { key: "agent", name: "Atendente", scope: "own", permissions: [] },
  { key: "reception", name: "Recepção", scope: "own", permissions: [] },
  {
    key: "marketing",
    name: "Marketing",
    scope: "own",
    permissions: ["campaigns.manage", "contents.manage", "reports.view"]
  }
];

/** Permissões que fazem do perfil uma liderança (gerente não pode criar). */
export const LEADER_PERMISSIONS = [
  "users.manage",
  "team.reassign",
  "ai.manage",
  "integrations.manage",
  "connections.manage",
  "settings.manage"
];
