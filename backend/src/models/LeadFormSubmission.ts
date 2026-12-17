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
import Contact from "./Contact";
import LeadForm from "./LeadForm";

/** Envio recebido por um formulário. status: ok | spam | invalid | error */
@Table({ tableName: "LeadFormSubmissions" })
class LeadFormSubmission extends Model<LeadFormSubmission> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => LeadForm)
  @Column
  formId: number;

  @BelongsTo(() => LeadForm)
  form: LeadForm;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @Column
  status: string;

  @Column
  error: string;

  @Column(DataType.JSONB)
  payload: Record<string, any>;

  @Column
  origin: string;

  @Column
  ip: string;

  @Default(0)
  @Column
  flowsStarted: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default LeadFormSubmission;
