/**
 * Exemplo: Bravos (oficina e vendas) → ticketz.
 *
 * ATENÇÃO: as consultas SQL abaixo são MODELOS. Os nomes de tabelas e colunas
 * do Bravos/Linx DMS precisam ser preenchidos por quem conhece o banco
 * (procure por "PREENCHER"). O resto (mapeamento, eventos, envio) está pronto.
 */
import { TicketzCrmClient } from "../ticketzCrmClient";
import { Tarefa } from "./sincronizador";

export const bravos = new TicketzCrmClient({
  baseUrl: process.env.TICKETZ_URL as string,
  token: process.env.TICKETZ_TOKEN_BRAVOS as string,
  logger: m => console.log(m)
});

interface LinhaOS {
  numero_os: string;
  cpf_cnpj: string | null;
  telefone: string | null;
  cliente: string | null;
  placa: string | null;
  modelo: string | null;
  consultor: string | null;
  servico: string | null;
  situacao: string; // ex.: "ABERTA" | "ENCERRADA" | "CANCELADA"
  aberta_em: Date;
  encerrada_em: Date | null;
  valor_total: number | null;
  alterado_em: Date;
}

/** O.S da oficina. Encerrada → evento "os_encerrada" (fluxo de pós-vendas). */
export const tarefaOS: Tarefa<LinhaOS> = {
  nome: "bravos.os",
  sql: `
    -- PREENCHER: tabela/colunas reais de O.S do Bravos
    SELECT ... AS numero_os, ... AS cpf_cnpj, ... AS telefone, ... AS cliente,
           ... AS placa, ... AS modelo, ... AS consultor, ... AS servico,
           ... AS situacao, ... AS aberta_em, ... AS encerrada_em,
           ... AS valor_total, ... AS alterado_em
      FROM ...
     WHERE ... >= ?            -- alterado_em
     ORDER BY ... ASC
     LIMIT 2000`,
  alteradoEm: l => new Date(l.alterado_em),
  mapear: l => {
    const encerrada = /ENCERR|FINALIZ|FATUR/i.test(l.situacao);
    if (/CANCEL/i.test(l.situacao)) return null; // ou use removeRecords
    return {
      tipo: "os",
      id: `OS-${l.numero_os}`,
      numero: l.telefone || undefined,
      documento: l.cpf_cnpj || undefined,
      nome: l.cliente || undefined,
      titulo: `O.S ${l.numero_os}${l.servico ? ` - ${l.servico}` : ""}`,
      subtitulo: [l.modelo, l.placa].filter(Boolean).join(" · ") || undefined,
      status: encerrada ? "Encerrada" : "Aberta",
      data: new Date(l.encerrada_em || l.aberta_em).toISOString(),
      valor: l.valor_total ?? undefined,
      campos: { Placa: l.placa, Modelo: l.modelo, Consultor: l.consultor },
      dados: { placa: l.placa, modelo: l.modelo, consultor: l.consultor },
      // dispara o fluxo de pós-vendas UMA vez por O.S
      evento: encerrada ? "os_encerrada" : undefined,
      dataEvento: l.encerrada_em ? new Date(l.encerrada_em).toISOString() : undefined
    };
  }
};

interface LinhaVenda {
  numero_nf: string;
  chassi: string;
  cpf_cnpj: string | null;
  telefone: string | null;
  cliente: string | null;
  modelo: string;
  ano: string | null;
  placa: string | null;
  vendedor: string | null;
  situacao: string; // ex.: "FATURADA" | "ENTREGUE"
  faturada_em: Date;
  entregue_em: Date | null;
  valor: number | null;
  novo: boolean; // 0km x usado
  alterado_em: Date;
}

/** Vendas e veículos. Faturada → "venda_faturada"; entregue → "venda_entregue". */
export const tarefaVendas: Tarefa<LinhaVenda> = {
  nome: "bravos.vendas",
  sql: `
    -- PREENCHER: tabela/colunas reais de vendas de veículos do Bravos
    SELECT ... FROM ... WHERE ... >= ? ORDER BY ... ASC LIMIT 2000`,
  alteradoEm: l => new Date(l.alterado_em),
  mapear: l => {
    const entregue = !!l.entregue_em || /ENTREG/i.test(l.situacao);
    return {
      tipo: "venda",
      id: `NF-${l.numero_nf}`,
      numero: l.telefone || undefined,
      documento: l.cpf_cnpj || undefined,
      nome: l.cliente || undefined,
      titulo: `Venda ${l.modelo}${l.novo ? " 0km" : ""}`,
      subtitulo: [l.ano, l.placa].filter(Boolean).join(" · ") || undefined,
      status: entregue ? "Entregue" : "Faturada",
      data: new Date(l.entregue_em || l.faturada_em).toISOString(),
      valor: l.valor ?? undefined,
      campos: { Chassi: l.chassi, Placa: l.placa, Vendedor: l.vendedor, Tipo: l.novo ? "0km" : "Usado" },
      dados: { chassi: l.chassi, modelo: l.modelo, vendedor: l.vendedor, novo: l.novo },
      evento: entregue ? "venda_entregue" : "venda_faturada"
    };
  }
};
