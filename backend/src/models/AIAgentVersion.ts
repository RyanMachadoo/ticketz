import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  Default,
  ForeignKey,
  BelongsTo,
  DataType
} from "sequelize-typescript";
import AIAgent from "./AIAgent";
import Company from "./Company";
import User from "./User";

/** Cada publicação das instruções de um agente (22/12/2026). */
@Table({ tableName: "AIAgentVersions" })
class AIAgentVersion extends Model<AIAgentVersion> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => AIAgent)
  @Column
  agentId: number;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column
  number: number;

  // Nulo na versão 1 de um agente convertido: era só texto.
  @Column(DataType.JSONB)
  blueprint: any;

  @Column(DataType.TEXT)
  systemPrompt: string;

  @Column(DataType.DECIMAL(4, 1))
  score: number;

  // Publicado por um admin sem passar nos testes.
  @Default(false)
  @Column
  forced: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AIAgentVersion;
