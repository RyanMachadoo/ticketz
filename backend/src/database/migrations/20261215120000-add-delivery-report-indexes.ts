import { QueryInterface } from "sequelize";

/**
 * Relatórios de entrega (15/12/2026): índices para casar os status
 * (entregue/lido/falhou) pelo id da mensagem e para filtrar por campanha.
 * Idempotente.
 */
const INDEXES: [string, string, string[]][] = [
  ["CampaignShipping", "campaign_shippings_wamid", ["wamid"]],
  ["CampaignShipping", "campaign_shippings_campaign", ["campaignId"]],
  ["ContentDeliveries", "content_deliveries_wamid", ["wamid"]]
];

const exists = async (q: QueryInterface, name: string): Promise<boolean> => {
  const [rows]: any = await q.sequelize.query(
    "SELECT 1 FROM pg_indexes WHERE indexname = :name",
    { replacements: { name } }
  );
  return rows.length > 0;
};

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    for (const [table, name, fields] of INDEXES) {
      // eslint-disable-next-line no-await-in-loop
      if (!(await exists(queryInterface, name))) {
        // eslint-disable-next-line no-await-in-loop
        await queryInterface.addIndex(table, fields, { name });
      }
    }
  },

  down: async (queryInterface: QueryInterface) => {
    for (const [table, name] of INDEXES) {
      // eslint-disable-next-line no-await-in-loop
      if (await exists(queryInterface, name)) await queryInterface.removeIndex(table, name);
    }
  }
};
