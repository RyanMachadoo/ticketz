import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  Default,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import Company from "./Company";
import CrmPipeline from "./CrmPipeline";

export type CrmStageKind = "open" | "won" | "lost";

/** Etapa de um funil. kind: open (em andamento), won (ganho), lost (perdido). */
@Table({ tableName: "CrmStages" })
class CrmStage extends Model<CrmStage> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => CrmPipeline)
  @Column
  pipelineId: number;

  @BelongsTo(() => CrmPipeline)
  pipeline: CrmPipeline;

  @Column
  name: string;

  @Default("#90A4AE")
  @Column
  color: string;

  @Default(0)
  @Column
  position: number;

  @Default("open")
  @Column
  kind: CrmStageKind;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default CrmStage;
