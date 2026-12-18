import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  Default
} from "sequelize-typescript";
import Company from "./Company";

/** Carro de test-drive (18/12/2026). kind: car. */
@Table({ tableName: "AppointmentResources" })
class AppointmentResource extends Model<AppointmentResource> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Default("car")
  @Column
  kind: string;

  @Column
  name: string;

  @Column
  plate: string;

  @Column
  notes: string;

  @Default(true)
  @Column
  isActive: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default AppointmentResource;
