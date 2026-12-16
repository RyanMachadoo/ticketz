import { QueryInterface, DataTypes } from "sequelize";

/**
 * Carteira de clientes e visitas na loja (16/12/2026, validado com o Ryan):
 *  - Users: WhatsApp pessoal, vendedor, recepção, presença na loja e escala;
 *  - Contacts.walletUserId/walletAssignedAt: dono do cliente na carteira;
 *  - Flows.stopRules: encerrar o fluxo quando o cliente compra/desiste;
 *  - StoreVisits: visitas registradas na tela "Visitas".
 * Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const users = await queryInterface.describeTable("Users");
    const userCols: Record<string, any> = {
      whatsappNumber: { type: DataTypes.STRING(20), allowNull: true },
      isSeller: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      isReception: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      presentOn: { type: DataTypes.DATEONLY, allowNull: true },
      lastStoreAssignAt: { type: DataTypes.DATE, allowNull: true }
    };
    for (const [col, def] of Object.entries(userCols)) {
      if (!users[col]) await queryInterface.addColumn("Users", col, def);
    }

    const contacts = await queryInterface.describeTable("Contacts");
    if (!contacts.walletUserId) {
      await queryInterface.addColumn("Contacts", "walletUserId", {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      });
    }
    if (!contacts.walletAssignedAt) {
      await queryInterface.addColumn("Contacts", "walletAssignedAt", {
        type: DataTypes.DATE,
        allowNull: true
      });
    }

    const flows = await queryInterface.describeTable("Flows");
    if (!flows.stopRules) {
      await queryInterface.addColumn("Flows", "stopRules", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    }

    const tables = (await queryInterface.showAllTables()).map((t: any) =>
      typeof t === "string" ? t : t.tableName
    );
    if (!tables.includes("StoreVisits")) {
      await queryInterface.createTable("StoreVisits", {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false
        },
        companyId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "Companies", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE"
        },
        contactId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "Contacts", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE"
        },
        userId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: { model: "Users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "SET NULL"
        },
        createdBy: { type: DataTypes.INTEGER, allowNull: true },
        pipelineId: { type: DataTypes.INTEGER, allowNull: true },
        dealId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: { model: "CrmDeals", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "SET NULL"
        },
        mode: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "rotation"
        },
        interest: { type: DataTypes.STRING(200), allowNull: true },
        notes: { type: DataTypes.TEXT, allowNull: true },
        status: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "open"
        },
        ownerKept: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false
        },
        visitedAt: { type: DataTypes.DATE, allowNull: false },
        closedAt: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false }
      });
      await queryInterface.addIndex("StoreVisits", ["companyId", "visitedAt"], {
        name: "store_visits_company_date"
      });
      await queryInterface.addIndex("StoreVisits", ["userId"], {
        name: "store_visits_user"
      });
      await queryInterface.addIndex("StoreVisits", ["contactId"], {
        name: "store_visits_contact"
      });
    }

    const idx: any[] = (
      await queryInterface.sequelize.query(
        `SELECT indexname FROM pg_indexes WHERE tablename = 'Contacts' AND indexname = 'contacts_wallet_user'`
      )
    )[0] as any[];
    if (!idx.length) {
      await queryInterface.addIndex("Contacts", ["companyId", "walletUserId"], {
        name: "contacts_wallet_user"
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    const tables = (await queryInterface.showAllTables()).map((t: any) =>
      typeof t === "string" ? t : t.tableName
    );
    if (tables.includes("StoreVisits"))
      await queryInterface.dropTable("StoreVisits");
    const contacts = await queryInterface.describeTable("Contacts");
    if (contacts.walletUserId) {
      await queryInterface
        .removeIndex("Contacts", "contacts_wallet_user")
        .catch(() => undefined);
      await queryInterface.removeColumn("Contacts", "walletUserId");
    }
    if (contacts.walletAssignedAt)
      await queryInterface.removeColumn("Contacts", "walletAssignedAt");
    const flows = await queryInterface.describeTable("Flows");
    if (flows.stopRules)
      await queryInterface.removeColumn("Flows", "stopRules");
    const users = await queryInterface.describeTable("Users");
    for (const col of [
      "whatsappNumber",
      "isSeller",
      "isReception",
      "presentOn",
      "lastStoreAssignAt"
    ]) {
      if (users[col]) await queryInterface.removeColumn("Users", col);
    }
  }
};
