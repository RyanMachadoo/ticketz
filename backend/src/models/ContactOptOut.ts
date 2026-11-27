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
import ContentCategory from "./ContentCategory";

/** Cliente que pediu para não receber uma categoria de conteúdo. */
@Table({ tableName: "ContactOptOuts" })
class ContactOptOut extends Model<ContactOptOut> {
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

  @ForeignKey(() => ContentCategory)
  @Column
  categoryId: number;

  @BelongsTo(() => ContentCategory)
  category: ContentCategory;

  // keyword (cliente respondeu SAIR) | user (atendente) | api
  @Column
  source: string;

  @Column(DataType.INTEGER)
  contentId: number;

  @Column(DataType.INTEGER)
  userId: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ContactOptOut;
