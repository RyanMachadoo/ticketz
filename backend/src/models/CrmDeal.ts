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
  BelongsTo,
  HasMany
} from "sequelize-typescript";
import Company from "./Company";
import CrmPipeline from "./CrmPipeline";
import CrmStage from "./CrmStage";
import Contact from "./Contact";
import Ticket from "./Ticket";
import User from "./User";
import CrmDealEvent from "./CrmDealEvent";

/**
 * Negócio (card do funil): um interesse de um contato num setor. O mesmo
 * contato pode ter vários negócios abertos em funis diferentes.
 */
@Table({ tableName: "CrmDeals" })
class CrmDeal extends Model<CrmDeal> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => CrmPipeline)
  @Column
  pipelineId: number;

  @BelongsTo(() => CrmPipeline)
  pipeline: CrmPipeline;

  @ForeignKey(() => CrmStage)
  @Column
  stageId: number;

  @BelongsTo(() => CrmStage)
  stage: CrmStage;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  // Conversa de origem (opcional).
  @ForeignKey(() => Ticket)
  @Column(DataType.INTEGER)
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  // Responsável.
  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column
  title: string;

  @Default(0)
  @Column(DataType.DECIMAL(14, 2))
  value: string;

  // open | won | lost (espelha o kind da etapa atual).
  @Default("open")
  @Column
  status: string;

  @Column(DataType.TEXT)
  lostReason: string;

  // manual | campanha | ia | anuncio | conversa | api ...
  @Default("manual")
  @Column
  source: string;

  @Column(DataType.DATEONLY)
  expectedCloseAt: string;

  @Column(DataType.TEXT)
  notes: string;

  // Valores dos campos extras do funil: { modelo: "T-Cross", placa: "ABC1D23" }
  @Default({})
  @Column(DataType.JSONB)
  customFields: Record<string, any>;

  @Default(0)
  @Column
  position: number;

  @Column(DataType.DATE)
  stageEnteredAt: Date;

  @Column(DataType.DATE)
  closedAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => CrmDealEvent)
  events: CrmDealEvent[];
}

export default CrmDeal;
