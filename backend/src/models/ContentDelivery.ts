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
import Content from "./Content";
import Contact from "./Contact";

/** Um envio de um conteúdo para um contato numa ocorrência. */
@Table({ tableName: "ContentDeliveries" })
class ContentDelivery extends Model<ContentDelivery> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => Content)
  @Column
  contentId: number;

  @BelongsTo(() => Content)
  content: Content;

  @Column
  categoryId: number;

  // data/hora da ocorrência (ex.: "2026-12-01T10:00") ou "teste-<ts>"
  @Column
  occurrence: string;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  // pending | sending | sent | failed | skipped_optout | skipped_limit | skipped_invalid
  @Default("pending")
  @Column
  status: string;

  @Column(DataType.DATE)
  scheduledAt: Date;

  @Column(DataType.DATE)
  sentAt: Date;

  @Column
  wamid: string;

  @Column(DataType.TEXT)
  error: string;

  @Default(0)
  @Column
  attempts: number;

  @Default(false)
  @Column
  isTest: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ContentDelivery;
