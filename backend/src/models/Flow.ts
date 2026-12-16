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
import FlowVersion from "./FlowVersion";

/** Nó do desenho (formato do React Flow, com a configuração em data). */
export interface FlowNode {
  id: string;
  type: string;
  position?: { x: number; y: number };
  data?: Record<string, any>;
}

/** Ligação entre blocos. sourceHandle = saída usada (ex.: "yes", "timeout"). */
export interface FlowEdge {
  id: string;
  source: string;
  sourceHandle?: string | null;
  target: string;
}

export interface FlowGraph {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

/**
 * Janela de envio: dias da semana (0=domingo ... 6=sábado) com faixa de horas
 * [início, fim). Fora da janela, os envios aguardam o próximo horário.
 */
export interface FlowStopRules {
  dealWon?: boolean;
  dealLost?: boolean;
  events?: string[];
}

export interface FlowSendWindow {
  enabled: boolean;
  days: Record<string, [number, number] | null>;
}

@Table({ tableName: "Flows" })
class Flow extends Model<Flow> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  // Chave estável dos fluxos criados pelo sistema (ex.: "pos_vendas").
  @Column(DataType.STRING)
  key: string;

  @Column
  name: string;

  @Column(DataType.TEXT)
  description: string;

  @Default(false)
  @Column
  isActive: boolean;

  // Cópia do gatilho da versão publicada (para achar fluxos por evento rápido).
  @Column(DataType.STRING)
  triggerType: string;

  @Default({})
  @Column(DataType.JSONB)
  triggerConfig: Record<string, any>;

  // Rascunho do desenho (o que está no editor).
  @Default({ nodes: [], edges: [] })
  @Column(DataType.JSONB)
  graph: FlowGraph;

  @ForeignKey(() => FlowVersion)
  @Column(DataType.INTEGER)
  publishedVersionId: number;

  @BelongsTo(() => FlowVersion, "publishedVersionId")
  publishedVersion: FlowVersion;

  @Default(true)
  @Column
  hasDraftChanges: boolean;

  // Conexão usada para enviar (null = conexão oficial padrão da empresa).
  @Column(DataType.INTEGER)
  whatsappId: number;

  @Column(DataType.JSONB)
  sendWindow: FlowSendWindow;

  // Encerrar execuções quando o cliente compra/desiste (16/12/2026):
  // { dealWon, dealLost, events: ["venda_faturada", ...] }
  @Column(DataType.JSONB)
  stopRules: FlowStopRules;

  // per_reference: bloqueia só o mesmo evento (mesma O.S/venda); sem
  // referência, 1 execução aberta por cliente.
  @Default("per_reference")
  @Column
  reentry: string;

  @Column(DataType.INTEGER)
  createdBy: number;

  @Column(DataType.INTEGER)
  updatedBy: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default Flow;
