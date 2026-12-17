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
 * Token de API por empresa e por finalidade (17/12/2026).
 *  scopes: "flows" (POST /flows/events), "contacts" (/contacts),
 *          "messages" (POST /api/messages/send)
 * Guarda só o sha256; o token aparece uma única vez ao ser criado.
 */
@Table({ tableName: "ApiTokens" })
class ApiToken extends Model<ApiToken> {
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

  @Column(DataType.JSONB)
  scopes: string[];

  @Column
  tokenHash: string;

  @Column
  tokenHint: string;

  @Default(true)
  @Column
  isActive: boolean;

  @Column(DataType.DATE)
  lastUsedAt: Date;

  @Column
  createdBy: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ApiToken;
