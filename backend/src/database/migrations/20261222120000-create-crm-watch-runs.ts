import { QueryInterface, DataTypes } from "sequelize";

/**
 * CRM no atendimento humano (22/12/2026, validado com o Ryan): cada leitura
 * que a IA faz de uma conversa atendida por pessoa, com o que registrou.
 * `lastMessageAt` marca até onde a conversa já foi lida. Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const tables = (await queryInterface.showAllTables()).map((t: any) =>
      typeof t === "string" ? t : t.tableName
    );
    if (tables.includes("CrmWatchRuns")) return;
    const fk = (model: string, onDelete = "SET NULL") => ({
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model, key: "id" },
      onUpdate: "CASCADE",
      onDelete
    });
    await queryInterface.createTable("CrmWatchRuns", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
      ticketId: { ...fk("Tickets", "CASCADE"), allowNull: false },
      contactId: fk("Contacts", "CASCADE"),
      queueId: fk("Queues"),
      userId: fk("Users"),
      agentId: fk("AIAgents"),
      trigger: { type: DataTypes.STRING(20), allowNull: false },
      status: { type: DataTypes.STRING(20), allowNull: false },
      attempts: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      lastMessageAt: { type: DataTypes.DATE(6), allowNull: false },
      summary: { type: DataTypes.STRING(1000), allowNull: true },
      actions: { type: DataTypes.JSONB, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("CrmWatchRuns", ["ticketId", "id"], {
      name: "crm_watch_runs_ticket"
    });
    await queryInterface.addIndex("CrmWatchRuns", ["companyId", "createdAt"], {
      name: "crm_watch_runs_company_created"
    });
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("CrmWatchRuns");
  }
};
