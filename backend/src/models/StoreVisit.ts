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
import User from "./User";
import CrmDeal from "./CrmDeal";

/**
 * Visita na loja registrada pela recepção (16/12/2026).
 *  mode: rotation (escala da loja) | preferred (cliente da carteira)
 *  status: open | won | lost
 *  ownerKept: o cliente já era da carteira de outro vendedor (dono mantido)
 */
@Table({ tableName: "StoreVisits" })
class StoreVisit extends Model<StoreVisit> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  userId: number;

  @BelongsTo(() => User, "userId")
  user: User;

  @Column(DataType.INTEGER)
  createdBy: number;

  @Column(DataType.INTEGER)
  pipelineId: number;

  @ForeignKey(() => CrmDeal)
  @Column(DataType.INTEGER)
  dealId: number;

  @BelongsTo(() => CrmDeal)
  deal: CrmDeal;

  @Default("rotation")
  @Column
  mode: string;

  @Column(DataType.STRING)
  interest: string;

  @Column(DataType.TEXT)
  notes: string;

  @Default("open")
  @Column
  status: string;

  @Default(false)
  @Column
  ownerKept: boolean;

  @Column(DataType.DATE)
  visitedAt: Date;

  @Column(DataType.DATE)
  closedAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default StoreVisit;
