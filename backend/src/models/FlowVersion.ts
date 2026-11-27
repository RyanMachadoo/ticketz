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
import Flow, { FlowGraph } from "./Flow";

/** Versão publicada (imutável) do desenho de um fluxo. */
@Table({ tableName: "FlowVersions" })
class FlowVersion extends Model<FlowVersion> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => Flow)
  @Column
  flowId: number;

  @BelongsTo(() => Flow, "flowId")
  flow: Flow;

  @Column
  version: number;

  @Column(DataType.JSONB)
  graph: FlowGraph;

  @Column(DataType.STRING)
  triggerType: string;

  @Default({})
  @Column(DataType.JSONB)
  triggerConfig: Record<string, any>;

  @Column(DataType.INTEGER)
  publishedBy: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default FlowVersion;
