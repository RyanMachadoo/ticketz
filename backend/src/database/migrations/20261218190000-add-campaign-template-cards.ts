import { QueryInterface, DataTypes } from "sequelize";

/**
 * Campanhas (18/12/2026, validado com o Ryan): templates de carrossel da Meta.
 * Um item por cartão: anexo (imagem/vídeo) e variáveis do cartão.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Campaigns");
    if (!table.templateCards) {
      await queryInterface.addColumn("Campaigns", "templateCards", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    }
  },
  down: async (queryInterface: QueryInterface) => {
    const table = await queryInterface.describeTable("Campaigns");
    if (table.templateCards)
      await queryInterface.removeColumn("Campaigns", "templateCards");
  }
};
