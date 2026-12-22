import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  ForeignKey
} from "sequelize-typescript";
import Company from "./Company";

/** Perfil de acesso da empresa (22/12/2026). */
@Table
class AccessRole extends Model<AccessRole> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  // Perfis prontos têm chave (admin, manager...); os criados na tela, não.
  @Column(DataType.STRING)
  key: string | null;

  @Column(DataType.STRING)
  name: string;

  // O que enxerga: "own" (só o dele), "sector" (os setores dele), "company".
  @Column(DataType.STRING)
  scope: string;

  @Column(DataType.JSONB)
  permissions: string[];

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AccessRole;
