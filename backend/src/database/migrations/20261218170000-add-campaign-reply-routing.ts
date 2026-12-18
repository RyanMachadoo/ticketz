import { QueryInterface, DataTypes } from "sequelize";

/**
 * Campanhas (18/12/2026, validado com o Ryan): etiqueta e fila da resposta.
 * Quem responder a campanha (até 7 dias) recebe a etiqueta na conversa e no
 * contato, e a conversa entra na fila da campanha.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Campaigns");
    if (!table.tagId) {
      await queryInterface.addColumn("Campaigns", "tagId", {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "Tags", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      });
    }
    if (!table.queueId) {
      await queryInterface.addColumn("Campaigns", "queueId", {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "Queues", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      });
    }
  },
  down: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Campaigns");
    if (table.queueId)
      await queryInterface.removeColumn("Campaigns", "queueId");
    if (table.tagId) await queryInterface.removeColumn("Campaigns", "tagId");
  }
};
