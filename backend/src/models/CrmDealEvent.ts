import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  DataType,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import Company from "./Company";
import CrmDeal from "./CrmDeal";
import User from "./User";

/**
 * Histórico do negócio. type:
 *  created | stage_changed | won | lost | reopened | updated | assigned | note
 */
@Table({ tableName: "CrmDealEvents" })
class CrmDealEvent extends Model<CrmDealEvent> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => CrmDeal)
  @Column
  dealId: number;

  @BelongsTo(() => CrmDeal)
  deal: CrmDeal;

  @Column(DataType.INTEGER)
  contactId: number;

  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column
  type: string;

  @Column(DataType.INTEGER)
  fromStageId: number;

  @Column(DataType.INTEGER)
  toStageId: number;

  @Column(DataType.JSONB)
  data: any;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default CrmDealEvent;
