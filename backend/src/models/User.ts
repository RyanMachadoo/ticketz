import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  BeforeCreate,
  BeforeUpdate,
  PrimaryKey,
  AutoIncrement,
  Default,
  HasMany,
  BelongsToMany,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import { hash, compare } from "bcryptjs";
import Ticket from "./Ticket";
import Queue from "./Queue";
import UserQueue from "./UserQueue";
import Company from "./Company";
import QuickMessage from "./QuickMessage";
import UserSocketSession from "./UserSocketSession"; // Importação da nova model

@Table
class User extends Model<User> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  email: string;

  @Column(DataType.VIRTUAL)
  password: string;

  @Column
  passwordHash: string;

  @Default(0)
  @Column
  tokenVersion: number;

  @Default("admin")
  @Column
  profile: string;

  @Column
  super: boolean;

  // Perfil de acesso (22/12/2026). "profile" continua dizendo se é admin.
  @Column(DataType.INTEGER)
  roleId: number;

  // Carteira / loja (16/12/2026): WhatsApp pessoal (avisos pelo número
  // oficial), vendedor da escala da loja, recepção (registra visitas),
  // presença do dia e última vez que recebeu cliente pela escala.
  @Column(DataType.STRING)
  whatsappNumber: string;

  @Default(false)
  @Column
  isSeller: boolean;

  @Default(false)
  @Column
  isReception: boolean;

  // Colaborador de apoio: recebe test-drive, visita e avaliação (18/12/2026)
  @Default(false)
  @Column
  isSupport: boolean;

  @Column(DataType.DATEONLY)
  presentOn: string;

  @Column(DataType.DATE)
  lastStoreAssignAt: Date;

  // Visões salvas da tela de conversas (pastas + filtros), por atendente.
  @Column(DataType.JSONB)
  ticketViews: any;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @BelongsToMany(() => Queue, () => UserQueue)
  queues: Queue[];

  @HasMany(() => QuickMessage, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
    hooks: true
  })
  quickMessages: QuickMessage[];

  @HasMany(() => UserSocketSession, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE"
  })
  socketSessions: UserSocketSession[]; // Nova associação

  @BeforeUpdate
  @BeforeCreate
  static hashPassword = async (instance: User): Promise<void> => {
    if (instance.password) {
      instance.passwordHash = await hash(instance.password, 8);
    }
  };

  public checkPassword = async (password: string): Promise<boolean> => {
    return compare(password, this.getDataValue("passwordHash"));
  };
}

export default User;
