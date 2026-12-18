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
import User from "./User";
import Contact from "./Contact";
import CrmDeal from "./CrmDeal";
import Ticket from "./Ticket";
import AIAgent from "./AIAgent";

/**
 * Tarefa do CRM (18/12/2026): retorno com prazo e responsável, ligado ao
 * cliente/negócio. status: open | done | canceled. notifiedAt: quando o
 * lembrete foi enviado ao responsável.
 */
@Table({ tableName: "CrmTasks" })
class CrmTask extends Model<CrmTask> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Column
  title: string;

  @Column(DataType.TEXT)
  description: string;

  @Column(DataType.DATE)
  dueAt: Date;

  @Default("open")
  @Column
  status: string;

  @ForeignKey(() => User)
  @Column
  assigneeId: number;

  @BelongsTo(() => User, "assigneeId")
  assignee: User;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @ForeignKey(() => CrmDeal)
  @Column
  dealId: number;

  @BelongsTo(() => CrmDeal)
  deal: CrmDeal;

  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @Column
  createdBy: number;

  @ForeignKey(() => AIAgent)
  @Column
  createdByAgentId: number;

  @BelongsTo(() => AIAgent, "createdByAgentId")
  createdByAgent: AIAgent;

  // Tarefa para a própria IA fazer (follow-up, 18/12/2026).
  @ForeignKey(() => AIAgent)
  @Column
  assigneeAgentId: number;

  @BelongsTo(() => AIAgent, "assigneeAgentId")
  assigneeAgent: AIAgent;

  @Column(DataType.DATE)
  completedAt: Date;

  @Column
  completedBy: number;

  @Column(DataType.DATE)
  notifiedAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default CrmTask;
