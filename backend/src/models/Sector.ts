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

/**
 * Setor da empresa: 0km, Seminovos, Consórcio... (22/12/2026). Os vínculos
 * (filas, funis, conexões e pessoas) ficam nas tabelas Sector*, lidas e
 * gravadas por services/AccessServices/SectorService.
 */
@Table
class Sector extends Model<Sector> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Column(DataType.STRING)
  name: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default Sector;
