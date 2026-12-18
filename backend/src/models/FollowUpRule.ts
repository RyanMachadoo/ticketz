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
import Whatsapp from "./Whatsapp";
import CrmPipeline from "./CrmPipeline";

/**
 * Regra de follow-up autônomo da IA (18/12/2026).
 * trigger: new_lead | stale_deal | no_reply | agent_task
 */
@Table({ tableName: "FollowUpRules" })
class FollowUpRule extends Model<FollowUpRule> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Column
  name: string;

  @Column
  trigger: string;

  @ForeignKey(() => AIAgent)
  @Column
  agentId: number;

  @BelongsTo(() => AIAgent)
  agent: AIAgent;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @ForeignKey(() => CrmPipeline)
  @Column
  pipelineId: number;

  @BelongsTo(() => CrmPipeline)
  pipeline: CrmPipeline;

  @Column(DataType.JSONB)
  stageIds: number[];

  @Column(DataType.JSONB)
  queueIds: number[];

  @Default(1440)
  @Column
  delayMinutes: number;

  @Column(DataType.TEXT)
  goal: string;

  @Column
  templateName: string;

  @Column
  templateLanguage: string;

  @Column(DataType.JSONB)
  templateParams: string[];

  @Default(3)
  @Column
  maxAttempts: number;

  @Default(48)
  @Column
  minIntervalHours: number;

  @Default(200)
  @Column
  dailyLimit: number;

  @Column(DataType.JSONB)
  sendWindow: any;

  @Default(true)
  @Column
  notifyOwner: boolean;

  @Default(false)
  @Column
  isActive: boolean;

  @Column(DataType.DATE)
  lastRunAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FollowUpRule;
