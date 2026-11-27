import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  Default,
  DataType,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import Company from "./Company";
import Flow from "./Flow";
import FlowVersion from "./FlowVersion";
import Contact from "./Contact";

/**
 * Execução de um fluxo para um cliente.
 * status: running | waiting | completed | failed | cancelled
 */
@Table({ tableName: "FlowRuns" })
class FlowRun extends Model<FlowRun> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => Flow)
  @Column
  flowId: number;

  @BelongsTo(() => Flow)
  flow: Flow;

  @ForeignKey(() => FlowVersion)
  @Column
  versionId: number;

  @BelongsTo(() => FlowVersion)
  version: FlowVersion;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @Column(DataType.INTEGER)
  dealId: number;

  @Column(DataType.INTEGER)
  ticketId: number;

  @Column(DataType.STRING)
  reference: string;

  @Column(DataType.STRING)
  lockKey: string;

  @Default("running")
  @Column
  status: string;

  @Default(false)
  @Column
  isTest: boolean;

  @Column(DataType.DATE)
  eventAt: Date;

  // Variáveis da execução: evento, respostas, retornos de API...
  @Default({})
  @Column(DataType.JSONB)
  context: Record<string, any>;

  // Bloco "pergunta/aguardar resposta" em espera (para casar a resposta).
  @Column(DataType.STRING)
  waitingNodeId: string;

  @Column(DataType.TEXT)
  lastError: string;

  @Column(DataType.INTEGER)
  startedBy: number;

  @Column(DataType.DATE)
  finishedAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FlowRun;
