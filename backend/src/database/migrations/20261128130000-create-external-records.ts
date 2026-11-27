import { QueryInterface, DataTypes } from "sequelize";

/**
 * CRM — Fase 4: conectores. Validado com o Ryan (27/11/2026):
 *  - o API interno dele ENVIA os dados (Bravos, Newcon, Locadora/Bravos e
 *    fontes novas cadastradas na tela); o ticketz guarda e mostra;
 *  - um token por fonte;
 *  - cliente casado por CPF/CNPJ (prioridade) + telefone.
 *
 *  IntegrationSources: fontes de dados (sistemas) e o hash do token.
 *  ExternalRecords:    registros recebidos (veículo, venda, O.S, cota,
 *                      locação ou qualquer tipo) ligados ao contato.
 *  Contacts.document:  CPF/CNPJ do contato (só dígitos).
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

    await queryInterface.createTable("IntegrationSources", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: companyRef,
      key: { type: DataTypes.STRING(40), allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      tokenHash: { type: DataTypes.STRING(64), allowNull: true },
      tokenHint: { type: DataTypes.STRING(12), allowNull: true },
      tokenCreatedAt: { type: DataTypes.DATE, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      lastSeenAt: { type: DataTypes.DATE, allowNull: true },
      lastRecordAt: { type: DataTypes.DATE, allowNull: true },
      lastEventAt: { type: DataTypes.DATE, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("IntegrationSources", ["companyId", "key"], {
      unique: true,
      name: "integration_sources_company_key"
    });
    await queryInterface.addIndex("IntegrationSources", ["tokenHash"], {
      name: "integration_sources_token_hash"
    });

    await queryInterface.createTable("ExternalRecords", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: companyRef,
      sourceId: {
        type: DataTypes.INTEGER,
        references: { model: "IntegrationSources", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      kind: { type: DataTypes.STRING(40), allowNull: false },
      externalId: { type: DataTypes.STRING(120), allowNull: false },
      contactId: {
        type: DataTypes.INTEGER,
        references: { model: "Contacts", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        allowNull: true
      },
      document: { type: DataTypes.STRING(14), allowNull: true },
      phone: { type: DataTypes.STRING(20), allowNull: true },
      title: { type: DataTypes.STRING(255), allowNull: false },
      subtitle: { type: DataTypes.STRING(255), allowNull: true },
      status: { type: DataTypes.STRING(80), allowNull: true },
      occurredAt: { type: DataTypes.DATE, allowNull: true },
      amount: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
      fields: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      data: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      url: { type: DataTypes.TEXT, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("ExternalRecords", ["sourceId", "kind", "externalId"], {
      unique: true,
      name: "external_records_source_kind_ext"
    });
    await queryInterface.addIndex("ExternalRecords", ["companyId", "contactId"], {
      name: "external_records_company_contact"
    });
    await queryInterface.addIndex("ExternalRecords", ["companyId", "document"], {
      name: "external_records_company_document"
    });

    await queryInterface.addColumn("Contacts", "document", {
      type: DataTypes.STRING(14),
      allowNull: true
    });
    await queryInterface.addIndex("Contacts", ["companyId", "document"], {
      name: "contacts_company_document"
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeIndex("Contacts", "contacts_company_document");
    await queryInterface.removeColumn("Contacts", "document");
    await queryInterface.dropTable("ExternalRecords");
    await queryInterface.dropTable("IntegrationSources");
  }
};
