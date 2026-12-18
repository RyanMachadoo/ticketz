import { QueryInterface, DataTypes } from "sequelize";

/**
 * Agendamentos (18/12/2026, validado com o Ryan):
 *  - AppointmentTypes: test-drive, visita à loja, avaliação de usado e
 *    revisão/serviço na oficina (duração, horários, antecedência, lembrete).
 *  - AppointmentResources: carros de test-drive.
 *  - Appointments: o agendamento (apoio ou consultor técnico, carro, status,
 *    lembretes).
 *  - Users.isSupport: colaborador de apoio (recebe test-drive, visita e
 *    avaliação; cada um tem sua agenda).
 * Idempotente.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const tables = (await queryInterface.showAllTables()).map((t: any) =>
      typeof t === "string" ? t : t.tableName
    );
    const fk = (model: string, onDelete = "SET NULL") => ({
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model, key: "id" },
      onUpdate: "CASCADE",
      onDelete
    });
    const ts = {
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    };

    const users = await queryInterface.describeTable("Users");
    if (!users.isSupport) {
      await queryInterface.addColumn("Users", "isSupport", {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      });
    }

    if (!tables.includes("AppointmentTypes")) {
      await queryInterface.createTable("AppointmentTypes", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
        key: { type: DataTypes.STRING(30), allowNull: false },
        name: { type: DataTypes.STRING(80), allowNull: false },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true
        },
        durationMinutes: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 60
        },
        hours: { type: DataTypes.JSONB, allowNull: true },
        minNoticeMinutes: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 60
        },
        maxDaysAhead: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 14
        },
        location: { type: DataTypes.STRING(200), allowNull: true },
        instructions: { type: DataTypes.TEXT, allowNull: true },
        reminderTemplateName: { type: DataTypes.STRING(120), allowNull: true },
        reminderTemplateLanguage: {
          type: DataTypes.STRING(20),
          allowNull: true
        },
        reminderTemplateParams: { type: DataTypes.JSONB, allowNull: true },
        config: { type: DataTypes.JSONB, allowNull: true },
        ...ts
      });
      await queryInterface.addIndex("AppointmentTypes", ["companyId", "key"], {
        name: "appointment_types_company_key",
        unique: true
      });
    }

    if (!tables.includes("AppointmentResources")) {
      await queryInterface.createTable("AppointmentResources", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
        kind: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "car"
        },
        name: { type: DataTypes.STRING(120), allowNull: false },
        plate: { type: DataTypes.STRING(20), allowNull: true },
        notes: { type: DataTypes.STRING(300), allowNull: true },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true
        },
        ...ts
      });
    }

    if (!tables.includes("Appointments")) {
      await queryInterface.createTable("Appointments", {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        companyId: { ...fk("Companies", "CASCADE"), allowNull: false },
        typeId: { ...fk("AppointmentTypes", "CASCADE"), allowNull: false },
        contactId: { ...fk("Contacts", "CASCADE"), allowNull: false },
        ticketId: fk("Tickets"),
        dealId: fk("CrmDeals"),
        staffUserId: fk("Users"),
        resourceId: fk("AppointmentResources"),
        externalStaff: { type: DataTypes.JSONB, allowNull: true },
        startAt: { type: DataTypes.DATE, allowNull: false },
        endAt: { type: DataTypes.DATE, allowNull: false },
        status: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "scheduled"
        },
        vehicle: { type: DataTypes.STRING(200), allowNull: true },
        notes: { type: DataTypes.TEXT, allowNull: true },
        createdBy: fk("Users"),
        createdByAgentId: fk("AIAgents"),
        reminders: { type: DataTypes.JSONB, allowNull: true },
        confirmedAt: { type: DataTypes.DATE, allowNull: true },
        canceledAt: { type: DataTypes.DATE, allowNull: true },
        cancelReason: { type: DataTypes.STRING(300), allowNull: true },
        attendedAt: { type: DataTypes.DATE, allowNull: true },
        noShowAt: { type: DataTypes.DATE, allowNull: true },
        ...ts
      });
      await queryInterface.addIndex("Appointments", ["companyId", "startAt"], {
        name: "appointments_company_start"
      });
      await queryInterface.addIndex("Appointments", ["contactId", "startAt"], {
        name: "appointments_contact_start"
      });
      await queryInterface.addIndex(
        "Appointments",
        ["staffUserId", "startAt"],
        {
          name: "appointments_staff_start"
        }
      );
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("Appointments");
    await queryInterface.dropTable("AppointmentResources");
    await queryInterface.dropTable("AppointmentTypes");
    const users = await queryInterface.describeTable("Users");
    if (users.isSupport)
      await queryInterface.removeColumn("Users", "isSupport");
  }
};
