import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  DataType,
  Default
} from "sequelize-typescript";
import Company from "./Company";

/**
 * Tipo de agendamento (18/12/2026): test_drive | visit | trade_in | service.
 * hours: { enabled, days: { "0".."6": [início, fim] | null } } (Brasília).
 * config (service): { apiUrl, apiToken, notifyNumber }.
 */
@Table({ tableName: "AppointmentTypes" })
class AppointmentType extends Model<AppointmentType> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Column
  key: string;

  @Column
  name: string;

  @Default(true)
  @Column
  isActive: boolean;

  @Default(60)
  @Column
  durationMinutes: number;

  @Column(DataType.JSONB)
  hours: any;

  @Default(60)
  @Column
  minNoticeMinutes: number;

  @Default(14)
  @Column
  maxDaysAhead: number;

  @Column
  location: string;

  @Column(DataType.TEXT)
  instructions: string;

  @Column
  reminderTemplateName: string;

  @Column
  reminderTemplateLanguage: string;

  @Column(DataType.JSONB)
  reminderTemplateParams: string[];

  @Column(DataType.JSONB)
  config: any;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AppointmentType;
