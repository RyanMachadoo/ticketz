import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  Unique,
  Default,
  HasMany,
  ForeignKey,
  BelongsTo,
  BelongsToMany,
  HasOne,
  DataType
} from "sequelize-typescript";
import ContactCustomField from "./ContactCustomField";
import Ticket from "./Ticket";
import Company from "./Company";
import Schedule from "./Schedule";
import ContactTag from "./ContactTag";
import Tag from "./Tag";
import WhatsappLidMap from "./WhatsappLidMap";
import User from "./User";

@Table
class Contact extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @AllowNull(false)
  @Unique
  @Column
  number: string;

  @AllowNull(false)
  @Default("")
  @Column
  email: string;

  // CPF/CNPJ (só dígitos). Casa o cliente com os sistemas (Bravos, Newcon...)
  @Column
  document: string;

  // Carteira (16/12/2026): vendedor dono do cliente.
  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  walletUserId: number;

  @BelongsTo(() => User, "walletUserId")
  walletUser: User;

  @Column(DataType.DATE)
  walletAssignedAt: Date;

  @Default("")
  @Column
  profilePicUrl: string;

  @Default("")
  @Column
  profileHiresPictureUrl: string;

  @Default("whatsapp")
  @Column
  channel: string;

  @Default(false)
  @Column
  isGroup: boolean;

  @Default(false)
  @Column
  disableBot: boolean;

  // Follow-up autônomo da IA pausado para este cliente (18/12/2026).
  @Default(false)
  @Column
  followUpPaused: boolean;

  @Default("available")
  @Column
  presence: string;

  @Column
  language: string;

  // Quem cadastrou (alcance por perfil, 22/12/2026)
  @Column(DataType.INTEGER)
  createdBy: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @HasMany(() => ContactCustomField)
  extraInfo: ContactCustomField[];

  @HasOne(() => WhatsappLidMap)
  whatsappLidMap: WhatsappLidMap;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @HasMany(() => Schedule, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
    hooks: true
  })
  schedules: Schedule[];

  @HasMany(() => ContactTag)
  contactTags: ContactTag[];

  @BelongsToMany(() => Tag, () => ContactTag)
  tags: Tag[];
}

export default Contact;
