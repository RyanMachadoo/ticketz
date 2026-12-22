import { QueryInterface, DataTypes } from "sequelize";

/**
 * Perfis de acesso e setores (22/12/2026). Idempotente.
 *  - AccessRoles: perfis da empresa (alcance + permissões);
 *  - Sectors: setores, com suas filas, funis, conexões e pessoas;
 *  - Users.roleId: perfil do usuário (os atuais recebem o perfil no 1º uso);
 *  - createdBy em Contacts, Campaigns e ContactLists: quem cadastrou.
 */
const link = (table: string, onDelete: string) => ({
  type: DataTypes.INTEGER,
  references: { model: table, key: "id" },
  onUpdate: "CASCADE",
  onDelete
});

const LINKS: [string, string, string][] = [
  ["SectorQueues", "queueId", "Queues"],
  ["SectorPipelines", "pipelineId", "CrmPipelines"],
  ["SectorWhatsapps", "whatsappId", "Whatsapps"],
  ["SectorUsers", "userId", "Users"]
];
const OWNED = ["Contacts", "Campaigns", "ContactLists"];

module.exports = {
  up: async (q: QueryInterface) => {
    const raw: any[] = await q.showAllTables();
    const tables = raw.map(t => (typeof t === "string" ? t : t.tableName));
    const id = { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true };
    const stamps = {
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    };
    if (!tables.includes("AccessRoles")) {
      await q.createTable("AccessRoles", {
        id,
        companyId: { ...link("Companies", "CASCADE"), allowNull: false },
        key: { type: DataTypes.STRING, allowNull: true },
        name: { type: DataTypes.STRING, allowNull: false },
        scope: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "own"
        },
        permissions: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: []
        },
        ...stamps
      });
      await q.addIndex("AccessRoles", ["companyId", "key"], {
        unique: true,
        name: "access_roles_company_key"
      });
    }
    if (!tables.includes("Sectors")) {
      await q.createTable("Sectors", {
        id,
        companyId: { ...link("Companies", "CASCADE"), allowNull: false },
        name: { type: DataTypes.STRING, allowNull: false },
        ...stamps
      });
    }
    // eslint-disable-next-line no-restricted-syntax
    for (const [table, column, target] of LINKS) {
      if (!tables.includes(table)) {
        // eslint-disable-next-line no-await-in-loop
        await q.createTable(table, {
          sectorId: { ...link("Sectors", "CASCADE"), primaryKey: true },
          [column]: { ...link(target, "CASCADE"), primaryKey: true }
        });
        // eslint-disable-next-line no-await-in-loop
        await q.addIndex(table, [column], { name: `${table}_${column}` });
      }
    }
    const users: any = await q.describeTable("Users");
    if (!users.roleId) {
      await q.addColumn("Users", "roleId", {
        ...link("AccessRoles", "SET NULL"),
        allowNull: true
      });
    }
    // eslint-disable-next-line no-restricted-syntax
    for (const table of OWNED) {
      // eslint-disable-next-line no-await-in-loop
      const cols: any = await q.describeTable(table);
      if (!cols.createdBy) {
        // eslint-disable-next-line no-await-in-loop
        await q.addColumn(table, "createdBy", {
          ...link("Users", "SET NULL"),
          allowNull: true
        });
      }
    }
  },

  down: async (q: QueryInterface) => {
    // eslint-disable-next-line no-restricted-syntax
    for (const table of OWNED) {
      // eslint-disable-next-line no-await-in-loop
      await q.removeColumn(table, "createdBy");
    }
    await q.removeColumn("Users", "roleId");
    // eslint-disable-next-line no-restricted-syntax
    for (const [table] of LINKS) {
      // eslint-disable-next-line no-await-in-loop
      await q.dropTable(table);
    }
    await q.dropTable("Sectors");
    await q.dropTable("AccessRoles");
  }
};
