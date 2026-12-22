import { QueryInterface, DataTypes } from "sequelize";

/**
 * Criação de agentes em time-line (22/12/2026, validado com o Ryan).
 *  - AIAgents.blueprint: a time-line publicada (de onde sai o systemPrompt);
 *  - AIAgents.draft: a time-line em edição. O atendimento só muda ao publicar;
 *  - AIAgents.buildStatus: draft | approved | forced. Nulo = agente anterior
 *    à time-line, que segue como estava;
 *  - AIAgentVersions: cada publicação, com nota e quem publicou;
 *  - AIAgentJobs: trabalhos da IA (montar, converter, corrigir, testar).
 * Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const tables = (await queryInterface.showAllTables()).map((t: any) =>
      typeof t === "string" ? t : t.tableName
    );
    const columns = await queryInterface.describeTable("AIAgents");
    if (!columns.blueprint)
      await queryInterface.addColumn("AIAgents", "blueprint", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    if (!columns.draft)
      await queryInterface.addColumn("AIAgents", "draft", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    if (!columns.buildStatus)
      await queryInterface.addColumn("AIAgents", "buildStatus", {
        type: DataTypes.STRING(20),
        allowNull: true
      });

    const fk = (model: string, onDelete = "SET NULL") => ({
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model, key: "id" },
      onUpdate: "CASCADE",
      onDelete
    });
    const base = {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
      agentId: { ...fk("AIAgents", "CASCADE"), allowNull: false },
      userId: fk("Users"),
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    };
    if (!tables.includes("AIAgentVersions")) {
      await queryInterface.createTable("AIAgentVersions", {
        ...base,
        number: { type: DataTypes.INTEGER, allowNull: false },
        blueprint: { type: DataTypes.JSONB, allowNull: true },
        systemPrompt: { type: DataTypes.TEXT, allowNull: false },
        score: { type: DataTypes.DECIMAL(4, 1), allowNull: true },
        forced: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false
        }
      });
      await queryInterface.addIndex("AIAgentVersions", ["agentId", "number"], {
        name: "ai_agent_versions_agent",
        unique: true
      });
    }
    if (!tables.includes("AIAgentJobs")) {
      await queryInterface.createTable("AIAgentJobs", {
        ...base,
        kind: { type: DataTypes.STRING(20), allowNull: false },
        status: { type: DataTypes.STRING(20), allowNull: false },
        progress: { type: DataTypes.JSONB, allowNull: true },
        result: { type: DataTypes.JSONB, allowNull: true },
        contentHash: { type: DataTypes.STRING(64), allowNull: true },
        score: { type: DataTypes.DECIMAL(4, 1), allowNull: true },
        passed: { type: DataTypes.BOOLEAN, allowNull: true },
        costUsd: { type: DataTypes.DECIMAL(10, 6), allowNull: true },
        error: { type: DataTypes.STRING(500), allowNull: true }
      });
      await queryInterface.addIndex("AIAgentJobs", ["agentId", "kind", "id"], {
        name: "ai_agent_jobs_agent"
      });
    }
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("AIAgentJobs");
    await queryInterface.dropTable("AIAgentVersions");
    await queryInterface.removeColumn("AIAgents", "buildStatus");
    await queryInterface.removeColumn("AIAgents", "draft");
    await queryInterface.removeColumn("AIAgents", "blueprint");
  }
};
