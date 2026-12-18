import { QueryInterface, DataTypes } from "sequelize";

/**
 * Agente de IA no sistema todo (18/12/2026, validado com o Ryan):
 *  - AIAgents.systemTools: { ferramenta: "off" | "auto" | "approval" }
 *  - CrmTasks: tarefas do CRM (retornos), para pessoas e, depois, para a IA
 *  - AgentApprovals: ações da IA que esperam aprovação humana
 * Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const agents = await queryInterface.describeTable("AIAgents");
    if (!agents.systemTools) {
      await queryInterface.addColumn("AIAgents", "systemTools", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    }

    const tables = (await queryInterface.showAllTables()).map((t: any) =>
      typeof t === "string" ? t : t.tableName
    );
    const fk = (model: string, onDelete = "SET NULL") => ({
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model, key: "id" },
      onUpdate: "CASCADE",
      onDelete
    });

    if (!tables.includes("CrmTasks")) {
      await queryInterface.createTable("CrmTasks", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
        title: { type: DataTypes.STRING(160), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        dueAt: { type: DataTypes.DATE, allowNull: false },
        status: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "open"
        },
        assigneeId: fk("Users"),
        contactId: fk("Contacts"),
        dealId: fk("CrmDeals"),
        ticketId: fk("Tickets"),
        createdBy: fk("Users"),
        createdByAgentId: fk("AIAgents"),
        completedAt: { type: DataTypes.DATE, allowNull: true },
        completedBy: fk("Users"),
        notifiedAt: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
      await queryInterface.addIndex(
        "CrmTasks",
        ["companyId", "status", "dueAt"],
        {
          name: "crm_tasks_company_status_due"
        }
      );
      await queryInterface.addIndex("CrmTasks", ["assigneeId", "status"], {
        name: "crm_tasks_assignee"
      });
      await queryInterface.addIndex("CrmTasks", ["contactId"], {
        name: "crm_tasks_contact"
      });
    }

    if (!tables.includes("AgentApprovals")) {
      await queryInterface.createTable("AgentApprovals", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
        agentId: fk("AIAgents"),
        ticketId: fk("Tickets"),
        contactId: fk("Contacts"),
        tool: { type: DataTypes.STRING(60), allowNull: false },
        input: { type: DataTypes.JSONB, allowNull: true },
        summary: { type: DataTypes.STRING(500), allowNull: false },
        status: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "pending"
        },
        approverId: fk("Users"),
        decidedBy: fk("Users"),
        decidedAt: { type: DataTypes.DATE, allowNull: true },
        result: { type: DataTypes.STRING(500), allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
      await queryInterface.addIndex("AgentApprovals", ["companyId", "status"], {
        name: "agent_approvals_company_status"
      });
      await queryInterface.addIndex("AgentApprovals", ["ticketId"], {
        name: "agent_approvals_ticket"
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("AgentApprovals");
    await queryInterface.dropTable("CrmTasks");
    const agents = await queryInterface.describeTable("AIAgents");
    if (agents.systemTools)
      await queryInterface.removeColumn("AIAgents", "systemTools");
  }
};
