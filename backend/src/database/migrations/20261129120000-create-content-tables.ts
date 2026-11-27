import { QueryInterface, DataTypes } from "sequelize";

/**
 * CRM — Fase 5: conteúdo recorrente com opt-out por categoria. Validado com o
 * Ryan (27/11/2026): tela de conteúdos (calendário), canal escolhido por
 * conteúdo, opt-out por categoria, limite configurável por categoria + teto
 * geral, categorias padrão Segurança e recall / Ofertas / Curiosidades e
 * conteúdo / Eventos e convites.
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
    const ts = {
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    };
    const pk = { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false };

    await queryInterface.createTable("ContentCategories", {
      id: pk,
      companyId: companyRef,
      key: { type: DataTypes.STRING(40), allowNull: false },
      name: { type: DataTypes.STRING(80), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      // null = sem limite; senão no máximo limitCount envios a cada limitDays
      limitCount: { type: DataTypes.INTEGER, allowNull: true },
      limitDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      ...ts
    });
    await queryInterface.addIndex("ContentCategories", ["companyId", "key"], {
      unique: true,
      name: "content_categories_company_key"
    });

    await queryInterface.createTable("Contents", {
      id: pk,
      companyId: companyRef,
      categoryId: {
        type: DataTypes.INTEGER,
        references: { model: "ContentCategories", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
        allowNull: false
      },
      name: { type: DataTypes.STRING(120), allowNull: false },
      channel: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "official" },
      whatsappId: {
        type: DataTypes.INTEGER,
        references: { model: "Whatsapps", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        allowNull: true
      },
      templateName: { type: DataTypes.STRING, allowNull: true },
      language: { type: DataTypes.STRING(20), allowNull: true },
      params: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      text: { type: DataTypes.TEXT, allowNull: true },
      audience: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      schedule: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "draft" },
      nextRunAt: { type: DataTypes.DATE, allowNull: true },
      lastRunAt: { type: DataTypes.DATE, allowNull: true },
      createdBy: { type: DataTypes.INTEGER, allowNull: true },
      updatedBy: { type: DataTypes.INTEGER, allowNull: true },
      ...ts
    });
    await queryInterface.addIndex("Contents", ["companyId", "status", "nextRunAt"], {
      name: "contents_company_status_next"
    });

    await queryInterface.createTable("ContentDeliveries", {
      id: pk,
      companyId: companyRef,
      contentId: {
        type: DataTypes.INTEGER,
        references: { model: "Contents", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      categoryId: { type: DataTypes.INTEGER, allowNull: false },
      occurrence: { type: DataTypes.STRING(40), allowNull: false },
      contactId: {
        type: DataTypes.INTEGER,
        references: { model: "Contacts", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "pending" },
      scheduledAt: { type: DataTypes.DATE, allowNull: false },
      sentAt: { type: DataTypes.DATE, allowNull: true },
      wamid: { type: DataTypes.STRING, allowNull: true },
      error: { type: DataTypes.TEXT, allowNull: true },
      attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isTest: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      ...ts
    });
    await queryInterface.addIndex("ContentDeliveries", ["contentId", "occurrence", "contactId"], {
      unique: true,
      name: "content_deliveries_unique"
    });
    await queryInterface.addIndex("ContentDeliveries", ["status", "scheduledAt"], {
      name: "content_deliveries_due"
    });
    await queryInterface.addIndex("ContentDeliveries", ["companyId", "contactId", "sentAt"], {
      name: "content_deliveries_contact_sent"
    });

    await queryInterface.createTable("ContactOptOuts", {
      id: pk,
      companyId: companyRef,
      contactId: {
        type: DataTypes.INTEGER,
        references: { model: "Contacts", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      categoryId: {
        type: DataTypes.INTEGER,
        references: { model: "ContentCategories", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      source: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "user" },
      contentId: { type: DataTypes.INTEGER, allowNull: true },
      userId: { type: DataTypes.INTEGER, allowNull: true },
      ...ts
    });
    await queryInterface.addIndex("ContactOptOuts", ["contactId", "categoryId"], {
      unique: true,
      name: "contact_optouts_unique"
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("ContactOptOuts");
    await queryInterface.dropTable("ContentDeliveries");
    await queryInterface.dropTable("Contents");
    await queryInterface.dropTable("ContentCategories");
  }
};
