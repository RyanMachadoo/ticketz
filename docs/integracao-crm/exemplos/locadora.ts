/**
 * Exemplo: Locadora (também no Bravos) → ticketz, com token próprio da fonte
 * "locadora". Consultas SQL são MODELOS ("PREENCHER").
 */
import { TicketzCrmClient } from "../ticketzCrmClient";
import { Tarefa } from "./sincronizador";

export const locadora = new TicketzCrmClient({
  baseUrl: process.env.TICKETZ_URL as string,
  token: process.env.TICKETZ_TOKEN_LOCADORA as string
});

interface LinhaLocacao {
  contrato: string;
  cpf_cnpj: string | null;
  telefone: string | null;
  cliente: string | null;
  veiculo: string;
  placa: string | null;
  situacao: string; // ex.: "RESERVA" | "ABERTO" | "DEVOLVIDO"
  retirada_em: Date;
  devolucao_em: Date | null;
  valor: number | null;
  alterado_em: Date;
}

export const tarefaLocacoes: Tarefa<LinhaLocacao> = {
  nome: "locadora.contratos",
  sql: `
    -- PREENCHER: tabelas/colunas reais de contratos da locadora no Bravos
    SELECT ... FROM ... WHERE ... >= ? ORDER BY ... ASC LIMIT 2000`,
  alteradoEm: l => new Date(l.alterado_em),
  mapear: l => {
    const devolvido = /DEVOLV|ENCERR/i.test(l.situacao);
    const reserva = /RESERV/i.test(l.situacao);
    return {
      tipo: "locacao",
      id: `CT-${l.contrato}`,
      numero: l.telefone || undefined,
      documento: l.cpf_cnpj || undefined,
      nome: l.cliente || undefined,
      titulo: `Contrato ${l.contrato} - ${l.veiculo}`,
      subtitulo: l.placa || undefined,
      status: devolvido ? "Devolvido" : reserva ? "Reserva" : "Em andamento",
      data: new Date(l.devolucao_em || l.retirada_em).toISOString(),
      valor: l.valor ?? undefined,
      campos: { Veículo: l.veiculo, Placa: l.placa },
      evento: devolvido ? "locacao_devolvida" : reserva ? "reserva_confirmada" : undefined
    };
  }
};
