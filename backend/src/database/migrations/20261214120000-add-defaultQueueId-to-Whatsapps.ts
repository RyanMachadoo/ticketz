import { QueryInterface, DataTypes } from "sequelize";

/**
 * Fila padrão da conexão: conversas que chegam sem fila (conexão oficial ou
 * conexão QR Code sem menu de filas) entram nesta fila, para que usuários
 * não-admin vinculados a ela as vejam. Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Whatsapps");
    if (!table.defaultQueueId) {
      await queryInterface.addColumn("Whatsapps", "defaultQueueId", {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "Queues", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Whatsapps");
    if (table.defaultQueueId) await queryInterface.removeColumn("Whatsapps", "defaultQueueId");
  }
};
