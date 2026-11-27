import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  Default,
  DataType,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import Company from "./Company";
import FlowRun from "./FlowRun";

/**
 * Agendamento durável de um bloco. status: pending | processing | done |
 * failed | cancelled. kind: execute | timeout.
 */
@Table({ tableName: "FlowTasks" })
class FlowTask extends Model<FlowTask> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => FlowRun)
  @Column
  runId: number;

  @BelongsTo(() => FlowRun)
  run: FlowRun;

  @Column
  nodeId: string;

  @Default("execute")
  @Column
  kind: string;

  @Column(DataType.DATE)
  runAt: Date;

  @Default("pending")
  @Column
  status: string;

  @Default(0)
  @Column
  attempts: number;

  @Column(DataType.TEXT)
  lastError: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FlowTask;
