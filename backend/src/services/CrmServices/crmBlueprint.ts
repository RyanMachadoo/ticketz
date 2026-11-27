import { CrmCustomField } from "../../models/CrmPipeline";
import { CrmStageKind } from "../../models/CrmStage";

/**
 * Funis padrão criados na primeira vez que a empresa abre o CRM (validado com
 * o Ryan em 26/11/2026). Tudo é editável depois na tela de configuração.
 */
export interface StageBlueprint {
  name: string;
  kind: CrmStageKind;
  color: string;
}

export interface PipelineBlueprint {
  key: string;
  name: string;
  color: string;
  stages: StageBlueprint[];
  customFields: CrmCustomField[];
  lostReasons: string[];
}

const open = (name: string, color = "#90A4AE"): StageBlueprint => ({
  name,
  kind: "open",
  color
});
const won = (name: string): StageBlueprint => ({
  name,
  kind: "won",
  color: "#2E7D32"
});
const lost = (): StageBlueprint => ({
  name: "Perdido",
  kind: "lost",
  color: "#C62828"
});

const salesLostReasons = [
  "Preço",
  "Comprou na concorrência",
  "Crédito não aprovado",
  "Desistiu da compra",
  "Sem retorno do cliente",
  "Outro"
];

export const CRM_PIPELINE_BLUEPRINT: PipelineBlueprint[] = [
  {
    key: "vendas_0km",
    name: "Vendas 0km",
    color: "#1565C0",
    stages: [
      open("Novo lead", "#64B5F6"),
      open("Em atendimento", "#4FC3F7"),
      open("Proposta", "#FFB74D"),
      open("Negociação", "#FF8A65"),
      won("Ganho"),
      lost()
    ],
    customFields: [],
    lostReasons: salesLostReasons
  },
  {
    key: "usados",
    name: "Usados",
    color: "#6A1B9A",
    stages: [
      open("Novo lead", "#64B5F6"),
      open("Em atendimento", "#4FC3F7"),
      open("Avaliação/Proposta", "#FFB74D"),
      open("Negociação", "#FF8A65"),
      won("Ganho"),
      lost()
    ],
    customFields: [
      { key: "modelo", label: "Modelo", type: "text" },
      { key: "ano", label: "Ano", type: "number" },
      { key: "placa", label: "Placa", type: "text" },
      { key: "carro_troca", label: "Carro na troca", type: "text" }
    ],
    lostReasons: salesLostReasons
  },
  {
    key: "consorcio",
    name: "Consórcio",
    color: "#00838F",
    stages: [
      open("Novo lead", "#64B5F6"),
      open("Simulação enviada", "#FFB74D"),
      open("Negociação", "#FF8A65"),
      won("Cota vendida"),
      lost()
    ],
    customFields: [
      { key: "valor_carta", label: "Valor da carta", type: "number" },
      { key: "prazo", label: "Prazo (meses)", type: "number" }
    ],
    lostReasons: [
      "Parcela acima do orçamento",
      "Preferiu financiamento",
      "Desistiu",
      "Sem retorno do cliente",
      "Outro"
    ]
  },
  {
    key: "pos_vendas",
    name: "Pós-vendas",
    color: "#EF6C00",
    stages: [
      open("Contato", "#64B5F6"),
      open("Orçamento", "#FFB74D"),
      open("Agendado", "#4DB6AC"),
      open("Em serviço", "#FF8A65"),
      won("Concluído"),
      lost()
    ],
    customFields: [
      { key: "placa", label: "Placa", type: "text" },
      { key: "numero_os", label: "Nº da O.S", type: "text" }
    ],
    lostReasons: [
      "Orçamento não aprovado",
      "Fez em outra oficina",
      "Sem retorno do cliente",
      "Outro"
    ]
  },
  {
    key: "pecas",
    name: "Peças",
    color: "#455A64",
    stages: [
      open("Novo pedido", "#64B5F6"),
      open("Orçamento", "#FFB74D"),
      open("Aguardando pagamento", "#FF8A65"),
      won("Vendido"),
      lost()
    ],
    customFields: [],
    lostReasons: [
      "Preço",
      "Sem estoque",
      "Comprou em outro lugar",
      "Sem retorno do cliente",
      "Outro"
    ]
  },
  {
    key: "locadora",
    name: "Locadora",
    color: "#2E7D32",
    stages: [
      open("Novo lead", "#64B5F6"),
      open("Cotação", "#FFB74D"),
      open("Reserva", "#4DB6AC"),
      won("Locado"),
      lost()
    ],
    customFields: [
      { key: "periodo", label: "Período", type: "text" },
      {
        key: "categoria",
        label: "Categoria",
        type: "select",
        options: ["Econômico", "Intermediário", "SUV", "Utilitário"]
      }
    ],
    lostReasons: [
      "Preço",
      "Sem disponibilidade",
      "Fechou com outra locadora",
      "Sem retorno do cliente",
      "Outro"
    ]
  }
];
