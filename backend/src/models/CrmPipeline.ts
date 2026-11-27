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
  HasMany
} from "sequelize-typescript";
import Company from "./Company";
import CrmStage from "./CrmStage";

/** Campo extra configurável de um funil (ex.: Usados -> Modelo, Placa). */
export interface CrmCustomField {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "select";
  options?: string[];
}

/**
 * Funil (pipeline) de um setor do grupo: Vendas 0km, Usados, Consórcio,
 * Pós-vendas, Peças, Locadora... Cada um com etapas, campos extras e motivos
 * de perda próprios.
 */
@Table({ tableName: "CrmPipelines" })
class CrmPipeline extends Model<CrmPipeline> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  // Chave estável dos funis criados pelo sistema (ex.: "usados"). null nos
  // funis criados na tela.
  @Column(DataType.STRING)
  key: string;

  @Column
  name: string;

  @Default("#2E5D8C")
  @Column
  color: string;

  @Default(0)
  @Column
  position: number;

  @Default(true)
  @Column
  isActive: boolean;

  @Default([])
  @Column(DataType.JSONB)
  customFields: CrmCustomField[];

  @Default([])
  @Column(DataType.JSONB)
  lostReasons: string[];

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => CrmStage)
  stages: CrmStage[];
}

export default CrmPipeline;
