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
  DataType,
  Default
} from "sequelize-typescript";
import Company from "./Company";

/**
 * Formulário de site / landing page (17/12/2026). Recebe envios pela chave
 * pública e dispara o evento `eventKey` nos fluxos.
 *  allowedOrigins: sites que podem enviar pelo navegador (vazio = qualquer um)
 *  fieldMap: { telefone: [...], nome: [...], email: [...] } nomes aceitos
 */
@Table({ tableName: "LeadForms" })
class LeadForm extends Model<LeadForm> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @Column
  name: string;

  @Column
  publicKey: string;

  @Column
  eventKey: string;

  @Column(DataType.JSONB)
  allowedOrigins: string[];

  @Column(DataType.JSONB)
  fieldMap: Record<string, string[]>;

  @Column
  redirectUrl: string;

  // Construtor (17/12/2026): { fields, appearance, flowId }
  @Column(DataType.JSONB)
  config: Record<string, any>;

  @Default(true)
  @Column
  isActive: boolean;

  @Default(0)
  @Column
  submissionsCount: number;

  @Column(DataType.DATE)
  lastSubmissionAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default LeadForm;
