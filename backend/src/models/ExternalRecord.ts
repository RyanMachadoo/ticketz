import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  DataType
} from "sequelize-typescript";
import Company from "./Company";
import Contact from "./Contact";
import IntegrationSource from "./IntegrationSource";

/**
 * Registro vindo de um sistema externo (veículo, venda, O.S, cota, locação
 * ou qualquer tipo). Único por fonte + tipo + id externo.
 */
@Table({ tableName: "ExternalRecords" })
class ExternalRecord extends Model<ExternalRecord> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => IntegrationSource)
  @Column
  sourceId: number;

  @BelongsTo(() => IntegrationSource)
  source: IntegrationSource;

  @Column
  kind: string;

  @Column
  externalId: string;

  @ForeignKey(() => Contact)
  @Column(DataType.INTEGER)
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @Column
  document: string;

  @Column
  phone: string;

  @Column
  title: string;

  @Column
  subtitle: string;

  @Column
  status: string;

  @Column(DataType.DATE)
  occurredAt: Date;

  @Column(DataType.DECIMAL(14, 2))
  amount: string;

  // [{ label: "Placa", value: "ABC1D23" }]
  @Column(DataType.JSONB)
  fields: { label: string; value: any }[];

  @Column(DataType.JSONB)
  data: Record<string, any>;

  @Column(DataType.TEXT)
  url: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ExternalRecord;
