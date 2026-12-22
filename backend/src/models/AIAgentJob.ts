import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  DataType
} from "sequelize-typescript";
import AIAgent from "./AIAgent";
import Company from "./Company";
import User from "./User";

export type AIAgentJobKind = "generate" | "convert" | "improve" | "test";

/**
 * Trabalho da IA na criação de um agente (22/12/2026). Roda em segundo plano
 * porque leva mais que o tempo de uma requisição; a tela acompanha por aqui.
 * status: running | done | failed
 */
@Table({ tableName: "AIAgentJobs" })
class AIAgentJob extends Model<AIAgentJob> {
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

  @Column
  kind: string;

  @Column
  status: string;

  @Column(DataType.JSONB)
  progress: { done: number; total: number } | null;

  @Column(DataType.JSONB)
  result: any;

  // Teste: marca do que foi testado. Mudou o agente, o teste não vale mais.
  @Column
  contentHash: string;

  @Column(DataType.DECIMAL(4, 1))
  score: number;

  @Column
  passed: boolean;

  @Column(DataType.DECIMAL(10, 6))
  costUsd: number;

  @Column
  error: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AIAgentJob;
