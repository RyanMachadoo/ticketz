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
import CrmDeal from "./CrmDeal";
import CrmTask from "./CrmTask";
import Ticket from "./Ticket";
import User from "./User";
import FollowUpRule from "./FollowUpRule";

/**
 * Decisão/envio do follow-up autônomo (18/12/2026).
 * status: done (enviou) | nothing (IA decidiu não contatar) | skipped | failed
 * kind: text | template | none
 */
@Table({ tableName: "FollowUpActions" })
class FollowUpAction extends Model<FollowUpAction> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => FollowUpRule)
  @Column
  ruleId: number;

  @BelongsTo(() => FollowUpRule)
  rule: FollowUpRule;

  @ForeignKey(() => CrmTask)
  @Column
  taskId: number;

  @ForeignKey(() => AIAgent)
  @Column
  agentId: number;

  @BelongsTo(() => AIAgent)
  agent: AIAgent;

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
  trigger: string;

  @Column
  status: string;

  @Default("none")
  @Column
  kind: string;

  @Column(DataType.STRING(1000))
  summary: string;

  @ForeignKey(() => User)
  @Column
  notifiedUserId: number;

  @BelongsTo(() => User)
  notifiedUser: User;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FollowUpAction;
