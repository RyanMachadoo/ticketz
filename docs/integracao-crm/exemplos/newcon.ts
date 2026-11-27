/**
 * Exemplo: Newcon (consórcio) → ticketz. Consultas SQL são MODELOS
 * ("PREENCHER"); o mapeamento e os eventos estão prontos.
 */
import { TicketzCrmClient } from "../ticketzCrmClient";
import { Tarefa } from "./sincronizador";

export const newcon = new TicketzCrmClient({
  baseUrl: process.env.TICKETZ_URL as string,
  token: process.env.TICKETZ_TOKEN_NEWCON as string
});

interface LinhaCota {
  grupo: string;
  cota: string;
  cpf_cnpj: string | null;
  telefone: string | null;
  consorciado: string | null;
  bem: string | null; // ex.: "Polo Track"
  valor_credito: number | null;
  situacao: string; // ex.: "ATIVA" | "CONTEMPLADA" | "QUITADA" | "CANCELADA"
  contemplada_em: Date | null;
  parcelas_atraso: number;
  vendida_em: Date;
  alterado_em: Date;
}

const competencia = () => new Date().toISOString().slice(0, 7); // "2026-11"

export const tarefaCotas: Tarefa<LinhaCota> = {
  nome: "newcon.cotas",
  sql: `
    -- PREENCHER: tabelas/colunas reais de cotas no Newcon
    SELECT ... FROM ... WHERE ... >= ? ORDER BY ... ASC LIMIT 2000`,
  alteradoEm: l => new Date(l.alterado_em),
  mapear: l => {
    const contemplada = /CONTEMPL/i.test(l.situacao);
    const atrasada = l.parcelas_atraso > 0;
    return {
      tipo: "cota",
      id: `${l.grupo}-${l.cota}`,
      numero: l.telefone || undefined,
      documento: l.cpf_cnpj || undefined,
      nome: l.consorciado || undefined,
      titulo: `Grupo ${l.grupo} cota ${l.cota}${l.bem ? ` - ${l.bem}` : ""}`,
      status: atrasada ? "Em atraso" : l.situacao.charAt(0) + l.situacao.slice(1).toLowerCase(),
      data: new Date(l.contemplada_em || l.vendida_em).toISOString(),
      valor: l.valor_credito ?? undefined,
      campos: { Grupo: l.grupo, Cota: l.cota, Bem: l.bem, "Parcelas em atraso": l.parcelas_atraso },
      dados: { grupo: l.grupo, cota: l.cota, atraso: l.parcelas_atraso },
      // contemplação dispara uma vez; atraso uma vez por mês (chaveEvento)
      evento: contemplada ? "cota_contemplada" : atrasada ? "parcela_atrasada" : undefined,
      chaveEvento: atrasada && !contemplada ? competencia() : undefined
    };
  }
};
