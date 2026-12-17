import { QueryInterface, DataTypes } from "sequelize";

/**
 * Área de Integrações (17/12/2026, validado com o Ryan):
 *  - LeadForms: formulários de sites/landing pages (chave pública por
 *    formulário). Cada envio cria/acha o contato e dispara o evento do fluxo.
 *  - LeadFormSubmissions: últimos envios (aceitos, spam, inválidos).
 *  - ApiTokens: tokens de API por empresa e por finalidade (eventos de fluxo,
 *    contatos, envio de mensagens). Os tokens antigos continuam valendo.
 * Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const tables = (await queryInterface.showAllTables()).map((t: any) =>
      typeof t === "string" ? t : t.tableName
    );

    if (!tables.includes("LeadForms")) {
      await queryInterface.createTable("LeadForms", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "Companies", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE"
        },
        name: { type: DataTypes.STRING(80), allowNull: false },
        publicKey: {
          type: DataTypes.STRING(40),
          allowNull: false,
          unique: true
        },
        eventKey: { type: DataTypes.STRING(60), allowNull: false },
        allowedOrigins: { type: DataTypes.JSONB, allowNull: true },
        fieldMap: { type: DataTypes.JSONB, allowNull: true },
        redirectUrl: { type: DataTypes.STRING(500), allowNull: true },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true
        },
        submissionsCount: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0
        },
        lastSubmissionAt: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
      await queryInterface.addIndex("LeadForms", ["companyId"], {
        name: "lead_forms_company"
      });
    }

    if (!tables.includes("LeadFormSubmissions")) {
      await queryInterface.createTable("LeadFormSubmissions", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "Companies", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE"
        },
        formId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "LeadForms", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE"
        },
        contactId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: { model: "Contacts", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "SET NULL"
        },
        status: { type: DataTypes.STRING(20), allowNull: false },
        error: { type: DataTypes.STRING(300), allowNull: true },
        payload: { type: DataTypes.JSONB, allowNull: true },
        origin: { type: DataTypes.STRING(200), allowNull: true },
        ip: { type: DataTypes.STRING(60), allowNull: true },
        flowsStarted: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0
        },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
      await queryInterface.addIndex(
        "LeadFormSubmissions",
        ["formId", "createdAt"],
        {
          name: "lead_form_submissions_form"
        }
      );
    }

    if (!tables.includes("ApiTokens")) {
      await queryInterface.createTable("ApiTokens", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "Companies", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE"
        },
        name: { type: DataTypes.STRING(80), allowNull: false },
        scopes: { type: DataTypes.JSONB, allowNull: false },
        tokenHash: {
          type: DataTypes.STRING(64),
          allowNull: false,
          unique: true
        },
        tokenHint: { type: DataTypes.STRING(20), allowNull: true },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true
        },
        lastUsedAt: { type: DataTypes.DATE, allowNull: true },
        createdBy: { type: DataTypes.INTEGER, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("LeadFormSubmissions");
    await queryInterface.dropTable("LeadForms");
    await queryInterface.dropTable("ApiTokens");
  }
};
