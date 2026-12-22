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
import Queue from "./Queue";
import Ticket from "./Ticket";
import User from "./User";

export interface CrmWatchAction {
  tool: string;
  text: string; // o que a IA pediu, em português
  result: string;
  status: "done" | "approval" | "error";
}

/**
 * Leitura da IA numa conversa atendida por pessoa (22/12/2026).
 * trigger: pause (15 min sem mensagem) | close (atendimento finalizado)
 * status: done (registrou algo) | nothing (nada novo) | failed
 */
@Table({ tableName: "CrmWatchRuns" })
class CrmWatchRun extends Model<CrmWatchRun> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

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

  @ForeignKey(() => Queue)
  @Column
  queueId: number;

  @BelongsTo(() => Queue)
  queue: Queue;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @ForeignKey(() => AIAgent)
  @Column
  agentId: number;

  @BelongsTo(() => AIAgent)
  agent: AIAgent;

  @Column
  trigger: string;

  @Column
  status: string;

  @Default(1)
  @Column
  attempts: number;

  @Column(DataType.DATE(6))
  lastMessageAt: Date;

  @Column(DataType.STRING(1000))
  summary: string;

  @Column(DataType.JSONB)
  actions: CrmWatchAction[];

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default CrmWatchRun;
