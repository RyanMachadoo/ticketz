import { QueryInterface, DataTypes } from "sequelize";

/**
 * Templates da Meta que os ATENDENTES podem enviar pela conversa, por conexão
 * oficial. Vazio = só o admin envia. Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Whatsapps");
    if (!table.attendantTemplates) {
      await queryInterface.addColumn("Whatsapps", "attendantTemplates", {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: []
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Whatsapps");
    if (table.attendantTemplates)
      await queryInterface.removeColumn("Whatsapps", "attendantTemplates");
  }
};
