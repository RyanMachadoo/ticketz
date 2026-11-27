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

/** Fonte de dados (sistema) que envia registros e eventos ao CRM. */
@Table({ tableName: "IntegrationSources" })
class IntegrationSource extends Model<IntegrationSource> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @Column
  key: string;

  @Column
  name: string;

  @Column(DataType.TEXT)
  description: string;

  // sha256 do token; o token em si só é mostrado uma vez ao gerar
  @Column
  tokenHash: string;

  @Column
  tokenHint: string;

  @Column(DataType.DATE)
  tokenCreatedAt: Date;

  @Default(true)
  @Column
  isActive: boolean;

  @Column(DataType.DATE)
  lastSeenAt: Date;

  @Column(DataType.DATE)
  lastRecordAt: Date;

  @Column(DataType.DATE)
  lastEventAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default IntegrationSource;
