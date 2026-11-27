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
import ContentCategory from "./ContentCategory";
import Whatsapp from "./Whatsapp";

/** Conteúdo recorrente (envio para um público em datas/repetições). */
@Table({ tableName: "Contents" })
class Content extends Model<Content> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => ContentCategory)
  @Column
  categoryId: number;

  @BelongsTo(() => ContentCategory)
  category: ContentCategory;

  @Column
  name: string;

  // official (template Meta) | baileys (texto livre, conexão comum)
  @Column
  channel: string;

  @ForeignKey(() => Whatsapp)
  @Column(DataType.INTEGER)
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @Column
  templateName: string;

  @Column
  language: string;

  @Column(DataType.JSONB)
  params: string[];

  @Column(DataType.TEXT)
  text: string;

  @Column(DataType.JSONB)
  audience: any;

  @Column(DataType.JSONB)
  schedule: any;

  // draft | active | paused | finished
  @Default("draft")
  @Column
  status: string;

  @Column(DataType.DATE)
  nextRunAt: Date;

  @Column(DataType.DATE)
  lastRunAt: Date;

  @Column(DataType.INTEGER)
  createdBy: number;

  @Column(DataType.INTEGER)
  updatedBy: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default Content;
