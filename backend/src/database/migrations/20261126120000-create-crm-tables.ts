import { QueryInterface, DataTypes } from "sequelize";

/**
 * CRM — Fase 1: funis por setor, etapas, negócios (cards) e histórico.
 *  - CrmPipelines: um funil por setor (0km, Usados, Consórcio...), com campos
 *    extras configuráveis e motivos de perda próprios.
 *  - CrmStages: etapas do funil; kind = open | won | lost.
 *  - CrmDeals: negócio de um contato num funil (um contato pode ter vários).
 *  - CrmDealEvents: histórico (criação, mudança de etapa, ganho/perda, nota...).
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const companyRef = {
      type: DataTypes.INTEGER,
      references: { model: "Companies", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
      allowNull: false
    };

    await queryInterface.createTable("CrmPipelines", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      companyId: companyRef,
      key: { type: DataTypes.STRING, allowNull: true },
      name: { type: DataTypes.STRING, allowNull: false },
      color: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "#2E5D8C"
      },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      customFields: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
      },
      lostReasons: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
      },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("CrmPipelines", ["companyId", "position"], {
      name: "crm_pipelines_company_position"
    });

    await queryInterface.createTable("CrmStages", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      companyId: companyRef,
      pipelineId: {
        type: DataTypes.INTEGER,
        references: { model: "CrmPipelines", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      name: { type: DataTypes.STRING, allowNull: false },
      color: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "#90A4AE"
      },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      kind: { type: DataTypes.STRING, allowNull: false, defaultValue: "open" },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("CrmStages", ["pipelineId", "position"], {
      name: "crm_stages_pipeline_position"
    });

    await queryInterface.createTable("CrmDeals", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      companyId: companyRef,
      pipelineId: {
        type: DataTypes.INTEGER,
        references: { model: "CrmPipelines", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      stageId: {
        type: DataTypes.INTEGER,
        references: { model: "CrmStages", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
        allowNull: false
      },
      contactId: {
        type: DataTypes.INTEGER,
        references: { model: "Contacts", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      ticketId: {
        type: DataTypes.INTEGER,
        references: { model: "Tickets", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        allowNull: true
      },
      userId: {
        type: DataTypes.INTEGER,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        allowNull: true
      },
      title: { type: DataTypes.STRING, allowNull: false },
      value: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "open"
      },
      lostReason: { type: DataTypes.TEXT, allowNull: true },
      source: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "manual"
      },
      expectedCloseAt: { type: DataTypes.DATEONLY, allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
      customFields: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {}
      },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      stageEnteredAt: { type: DataTypes.DATE, allowNull: true },
      closedAt: { type: DataTypes.DATE, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex(
      "CrmDeals",
      ["companyId", "pipelineId", "stageId"],
      {
        name: "crm_deals_company_pipeline_stage"
      }
    );
    await queryInterface.addIndex("CrmDeals", ["contactId"], {
      name: "crm_deals_contact"
    });
    await queryInterface.addIndex("CrmDeals", ["userId"], {
      name: "crm_deals_user"
    });

    await queryInterface.createTable("CrmDealEvents", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      companyId: companyRef,
      dealId: {
        type: DataTypes.INTEGER,
        references: { model: "CrmDeals", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      contactId: { type: DataTypes.INTEGER, allowNull: true },
      userId: { type: DataTypes.INTEGER, allowNull: true },
      type: { type: DataTypes.STRING, allowNull: false },
      fromStageId: { type: DataTypes.INTEGER, allowNull: true },
      toStageId: { type: DataTypes.INTEGER, allowNull: true },
      data: { type: DataTypes.JSONB, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("CrmDealEvents", ["dealId", "createdAt"], {
      name: "crm_deal_events_deal_created"
    });
    await queryInterface.addIndex("CrmDealEvents", ["contactId", "createdAt"], {
      name: "crm_deal_events_contact_created"
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("CrmDealEvents");
    await queryInterface.dropTable("CrmDeals");
    await queryInterface.dropTable("CrmStages");
    await queryInterface.dropTable("CrmPipelines");
  }
};
