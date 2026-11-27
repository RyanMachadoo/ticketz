import { QueryInterface, DataTypes } from "sequelize";

/**
 * CRM — Fase 2: editor visual de fluxos (tipo n8n) e o motor que executa.
 *  - Flows: o fluxo (rascunho do desenho, gatilho, janela de envio, reentrada).
 *  - FlowVersions: versões publicadas do desenho. Cada execução fica presa à
 *    versão em que começou (editar não quebra quem está no meio do caminho).
 *  - FlowRuns: uma execução do fluxo para um cliente.
 *  - FlowTasks: agendamento durável dos próximos blocos (worker com trava).
 *  - FlowRunLogs: histórico de cada bloco executado (tela de execuções).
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

    await queryInterface.createTable("Flows", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: companyRef,
      key: { type: DataTypes.STRING, allowNull: true },
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      triggerType: { type: DataTypes.STRING, allowNull: true },
      triggerConfig: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      graph: { type: DataTypes.JSONB, allowNull: false, defaultValue: { nodes: [], edges: [] } },
      publishedVersionId: { type: DataTypes.INTEGER, allowNull: true },
      hasDraftChanges: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      whatsappId: { type: DataTypes.INTEGER, allowNull: true },
      sendWindow: { type: DataTypes.JSONB, allowNull: true },
      reentry: { type: DataTypes.STRING, allowNull: false, defaultValue: "per_reference" },
      createdBy: { type: DataTypes.INTEGER, allowNull: true },
      updatedBy: { type: DataTypes.INTEGER, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("Flows", ["companyId", "isActive", "triggerType"], {
      name: "flows_company_active_trigger"
    });

    await queryInterface.createTable("FlowVersions", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: companyRef,
      flowId: {
        type: DataTypes.INTEGER,
        references: { model: "Flows", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      version: { type: DataTypes.INTEGER, allowNull: false },
      graph: { type: DataTypes.JSONB, allowNull: false },
      triggerType: { type: DataTypes.STRING, allowNull: true },
      triggerConfig: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      publishedBy: { type: DataTypes.INTEGER, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("FlowVersions", ["flowId", "version"], {
      unique: true,
      name: "flow_versions_flow_version"
    });

    await queryInterface.createTable("FlowRuns", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: companyRef,
      flowId: {
        type: DataTypes.INTEGER,
        references: { model: "Flows", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      // null nas execuções de TESTE (usam o rascunho, guardado no context).
      versionId: {
        type: DataTypes.INTEGER,
        references: { model: "FlowVersions", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: true
      },
      contactId: {
        type: DataTypes.INTEGER,
        references: { model: "Contacts", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      dealId: { type: DataTypes.INTEGER, allowNull: true },
      ticketId: { type: DataTypes.INTEGER, allowNull: true },
      reference: { type: DataTypes.STRING, allowNull: true },
      // Trava de reentrada: preenchida enquanto a execução está aberta
      // (índice único parcial abaixo); limpa ao terminar.
      lockKey: { type: DataTypes.STRING, allowNull: true },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: "running" },
      isTest: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      eventAt: { type: DataTypes.DATE, allowNull: true },
      context: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      waitingNodeId: { type: DataTypes.STRING, allowNull: true },
      lastError: { type: DataTypes.TEXT, allowNull: true },
      startedBy: { type: DataTypes.INTEGER, allowNull: true },
      finishedAt: { type: DataTypes.DATE, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("FlowRuns", ["flowId", "status"], { name: "flow_runs_flow_status" });
    await queryInterface.addIndex("FlowRuns", ["contactId", "status"], { name: "flow_runs_contact_status" });
    // Reentrada: só uma execução aberta por lockKey (índice único parcial).
    await queryInterface.sequelize.query(
      'CREATE UNIQUE INDEX IF NOT EXISTS flow_runs_lock_key ON "FlowRuns" ("lockKey") WHERE "lockKey" IS NOT NULL'
    );

    await queryInterface.createTable("FlowTasks", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: companyRef,
      runId: {
        type: DataTypes.INTEGER,
        references: { model: "FlowRuns", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      nodeId: { type: DataTypes.STRING, allowNull: false },
      // execute: executar o bloco | timeout: prazo de "aguardar resposta" venceu
      kind: { type: DataTypes.STRING, allowNull: false, defaultValue: "execute" },
      runAt: { type: DataTypes.DATE, allowNull: false },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: "pending" },
      attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      lastError: { type: DataTypes.TEXT, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("FlowTasks", ["status", "runAt"], { name: "flow_tasks_status_run_at" });
    await queryInterface.addIndex("FlowTasks", ["runId"], { name: "flow_tasks_run" });

    await queryInterface.createTable("FlowRunLogs", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: companyRef,
      runId: {
        type: DataTypes.INTEGER,
        references: { model: "FlowRuns", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      nodeId: { type: DataTypes.STRING, allowNull: false },
      nodeType: { type: DataTypes.STRING, allowNull: false },
      status: { type: DataTypes.STRING, allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: true },
      data: { type: DataTypes.JSONB, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("FlowRunLogs", ["runId", "createdAt"], { name: "flow_run_logs_run_created" });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("FlowRunLogs");
    await queryInterface.dropTable("FlowTasks");
    await queryInterface.dropTable("FlowRuns");
    await queryInterface.dropTable("FlowVersions");
    await queryInterface.dropTable("Flows");
  }
};
