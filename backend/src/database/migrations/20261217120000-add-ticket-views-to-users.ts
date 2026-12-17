import { QueryInterface, DataTypes } from "sequelize";

/**
 * Nova visualização das conversas (17/12/2026, validado com o Ryan):
 *  - Users.ticketViews: visões salvas do atendente (pastas + filtros);
 *  - índice Messages(ticketId, createdAt): acha a última mensagem de cada
 *    conversa para o "tempo de espera" sem varrer o histórico inteiro.
 *    Criado com CONCURRENTLY para não travar a gravação de mensagens; se o
 *    banco não aceitar, segue sem o índice (a tela funciona, só mais lenta).
 * Idempotente.
 */
const INDEX_NAME = "messages_ticket_created";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const users = await queryInterface.describeTable("Users");
    if (!users.ticketViews) {
      await queryInterface.addColumn("Users", "ticketViews", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    }

    try {
      await queryInterface.sequelize.query(
        `CREATE INDEX CONCURRENTLY IF NOT EXISTS "${INDEX_NAME}" ON "Messages" ("ticketId", "createdAt")`
      );
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(
        `[migration] índice ${INDEX_NAME} não criado:`,
        err?.message
      );
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      `DROP INDEX IF EXISTS "${INDEX_NAME}"`
    );
    const users = await queryInterface.describeTable("Users");
    if (users.ticketViews) {
      await queryInterface.removeColumn("Users", "ticketViews");
    }
  }
};
