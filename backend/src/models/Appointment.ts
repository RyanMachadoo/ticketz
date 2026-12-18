import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  DataType,
  Default
} from "sequelize-typescript";
import Company from "./Company";
import AppointmentType from "./AppointmentType";
import AppointmentResource from "./AppointmentResource";
import Contact from "./Contact";
import Ticket from "./Ticket";
import CrmDeal from "./CrmDeal";
import User from "./User";
import AIAgent from "./AIAgent";

/**
 * Agendamento (18/12/2026).
 * status: scheduled | confirmed | done | no_show | canceled
 * externalStaff (oficina): { id, name, whatsapp } do consultor técnico (Bravos).
 * reminders: { eve?: { at, wamid, kind }, soon?: {...}, staff?: {...} }
 */
@Table({ tableName: "Appointments" })
class Appointment extends Model<Appointment> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => AppointmentType)
  @Column
  typeId: number;

  @BelongsTo(() => AppointmentType)
  type: AppointmentType;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @ForeignKey(() => CrmDeal)
  @Column
  dealId: number;

  @BelongsTo(() => CrmDeal)
  deal: CrmDeal;

  @ForeignKey(() => User)
  @Column
  staffUserId: number;

  @BelongsTo(() => User, "staffUserId")
  staff: User;

  @ForeignKey(() => AppointmentResource)
  @Column
  resourceId: number;

  @BelongsTo(() => AppointmentResource)
  resource: AppointmentResource;

  @Column(DataType.JSONB)
  externalStaff: { id?: string; name?: string; whatsapp?: string } | null;

  @Column(DataType.DATE)
  startAt: Date;

  @Column(DataType.DATE)
  endAt: Date;

  @Default("scheduled")
  @Column
  status: string;

  @Column
  vehicle: string;

  @Column(DataType.TEXT)
  notes: string;

  @ForeignKey(() => User)
  @Column
  createdBy: number;

  @ForeignKey(() => AIAgent)
  @Column
  createdByAgentId: number;

  @BelongsTo(() => AIAgent)
  createdByAgent: AIAgent;

  @Column(DataType.JSONB)
  reminders: any;

  @Column(DataType.DATE)
  confirmedAt: Date;

  @Column(DataType.DATE)
  canceledAt: Date;

  @Column
  cancelReason: string;

  @Column(DataType.DATE)
  attendedAt: Date;

  @Column(DataType.DATE)
  noShowAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default Appointment;
