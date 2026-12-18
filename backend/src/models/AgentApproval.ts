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
import AIAgent from "./AIAgent";
import Contact from "./Contact";
import Ticket from "./Ticket";
import User from "./User";

/**
 * Ação do agente de IA esperando aprovação (18/12/2026).
 * status: pending | approved | rejected | failed
 */
@Table({ tableName: "AgentApprovals" })
class AgentApproval extends Model<AgentApproval> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => AIAgent)
  @Column
  agentId: number;

  @BelongsTo(() => AIAgent)
  agent: AIAgent;

  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @Column
  tool: string;

  @Column(DataType.JSONB)
  input: Record<string, any>;

  @Column
  summary: string;

  @Default("pending")
  @Column
  status: string;

  @ForeignKey(() => User)
  @Column
  approverId: number;

  @BelongsTo(() => User, "approverId")
  approver: User;

  @Column
  decidedBy: number;

  @Column(DataType.DATE)
  decidedAt: Date;

  @Column
  result: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AgentApproval;
