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

/** Categoria de conteúdo (opt-out e limite de envios por categoria). */
@Table({ tableName: "ContentCategories" })
class ContentCategory extends Model<ContentCategory> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Column
  key: string;

  @Column
  name: string;

  @Column(DataType.TEXT)
  description: string;

  // null = sem limite
  @Column(DataType.INTEGER)
  limitCount: number;

  @Default(30)
  @Column
  limitDays: number;

  @Default(true)
  @Column
  isActive: boolean;

  @Default(0)
  @Column
  position: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ContentCategory;
