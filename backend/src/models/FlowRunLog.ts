import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  DataType,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import Company from "./Company";
import FlowRun from "./FlowRun";

/** Registro de cada bloco executado. status: ok | error | waiting | skipped */
@Table({ tableName: "FlowRunLogs" })
class FlowRunLog extends Model<FlowRunLog> {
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

  @Column
  nodeType: string;

  @Column
  status: string;

  @Column(DataType.TEXT)
  message: string;

  @Column(DataType.JSONB)
  data: any;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FlowRunLog;
