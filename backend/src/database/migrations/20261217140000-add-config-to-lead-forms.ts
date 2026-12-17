import { QueryInterface, DataTypes } from "sequelize";

/**
 * Construtor de formulários (17/12/2026, validado com o Ryan): campos,
 * aparência e fluxo de destino de cada formulário ficam em LeadForms.config.
 * Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const cols = await queryInterface.describeTable("LeadForms");
    if (!cols.config) {
      await queryInterface.addColumn("LeadForms", "config", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    const cols = await queryInterface.describeTable("LeadForms");
    if (cols.config) await queryInterface.removeColumn("LeadForms", "config");
  }
};
