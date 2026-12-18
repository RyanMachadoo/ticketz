import { QueryInterface, DataTypes } from "sequelize";

/**
 * Follow-up autônomo da IA (18/12/2026, validado com o Ryan):
 *  - FollowUpRules: regras por gatilho (lead novo sem resposta, negócio parado,
 *    cliente parou de responder, tarefas da própria IA), com template da Meta
 *    para fora da janela de 24h e limites (janela de envio, tentativas,
 *    intervalo mínimo, limite diário).
 *  - FollowUpActions: histórico de cada decisão/envio da IA.
 *  - Contacts.followUpPaused: cliente fora do follow-up (pausado ou pediu SAIR).
 *  - CrmTasks.assigneeAgentId: tarefa para a própria IA fazer.
 * Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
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

    if (!tables.includes("FollowUpRules")) {
      await queryInterface.createTable("FollowUpRules", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
        name: { type: DataTypes.STRING(120), allowNull: false },
        trigger: { type: DataTypes.STRING(30), allowNull: false },
        agentId: fk("AIAgents"),
        whatsappId: fk("Whatsapps"),
        pipelineId: fk("CrmPipelines"),
        stageIds: { type: DataTypes.JSONB, allowNull: true },
        queueIds: { type: DataTypes.JSONB, allowNull: true },
        delayMinutes: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1440
        },
        goal: { type: DataTypes.TEXT, allowNull: true },
        templateName: { type: DataTypes.STRING(120), allowNull: true },
        templateLanguage: { type: DataTypes.STRING(20), allowNull: true },
        templateParams: { type: DataTypes.JSONB, allowNull: true },
        maxAttempts: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 3
        },
        minIntervalHours: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 48
        },
        dailyLimit: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 200
        },
        sendWindow: { type: DataTypes.JSONB, allowNull: true },
        notifyOwner: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false
        },
        lastRunAt: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
      await queryInterface.addIndex(
        "FollowUpRules",
        ["companyId", "isActive"],
        {
          name: "followup_rules_company_active"
        }
      );
    }

    if (!tables.includes("FollowUpActions")) {
      await queryInterface.createTable("FollowUpActions", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
        ruleId: fk("FollowUpRules"),
        taskId: fk("CrmTasks"),
        agentId: fk("AIAgents"),
        contactId: fk("Contacts", "CASCADE"),
        dealId: fk("CrmDeals"),
        ticketId: fk("Tickets"),
        trigger: { type: DataTypes.STRING(30), allowNull: false },
        status: { type: DataTypes.STRING(20), allowNull: false },
        kind: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "none"
        },
        summary: { type: DataTypes.STRING(1000), allowNull: true },
        notifiedUserId: fk("Users"),
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
      await queryInterface.addIndex(
        "FollowUpActions",
        ["companyId", "createdAt"],
        { name: "followup_actions_company_created" }
      );
      await queryInterface.addIndex(
        "FollowUpActions",
        ["contactId", "createdAt"],
        { name: "followup_actions_contact_created" }
      );
      await queryInterface.addIndex(
        "FollowUpActions",
        ["ruleId", "createdAt"],
        {
          name: "followup_actions_rule_created"
        }
      );
    }

    const contacts = await queryInterface.describeTable("Contacts");
    if (!contacts.followUpPaused) {
      await queryInterface.addColumn("Contacts", "followUpPaused", {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      });
    }

    const tasks = await queryInterface.describeTable("CrmTasks");
    if (!tasks.assigneeAgentId) {
      await queryInterface.addColumn(
        "CrmTasks",
        "assigneeAgentId",
        fk("AIAgents")
      );
    }
  },

  down: async (queryInterface: QueryInterface) => {
    const tasks = await queryInterface.describeTable("CrmTasks");
    if (tasks.assigneeAgentId)
      await queryInterface.removeColumn("CrmTasks", "assigneeAgentId");
    const contacts = await queryInterface.describeTable("Contacts");
    if (contacts.followUpPaused)
      await queryInterface.removeColumn("Contacts", "followUpPaused");
    await queryInterface.dropTable("FollowUpActions");
    await queryInterface.dropTable("FollowUpRules");
  }
};
