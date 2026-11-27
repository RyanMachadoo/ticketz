/**
 * Sincronizador incremental genérico: a cada X minutos busca no sistema o que
 * mudou desde a última execução ("marca d'água") e envia ao ticketz.
 *
 * Plugue a função de consulta do seu API (pool MySQL do Bravos/Newcon etc.).
 * A marca d'água fica num arquivo JSON; troque por uma tabela se preferir.
 */
import { promises as fs } from "fs";
import { CrmRecord, TicketzCrmClient } from "../ticketzCrmClient";

export type Consulta = <T = any>(sql: string, params?: unknown[]) => Promise<T[]>;

export interface Tarefa<Linha> {
  nome: string; // ex.: "bravos.os"
  sql: string; // precisa filtrar por "alterado desde ?" e ordenar por essa data
  mapear: (linha: Linha) => CrmRecord | null; // null = ignora a linha
  alteradoEm: (linha: Linha) => Date; // coluna de "última alteração" da linha
}

const ARQUIVO = process.env.TICKETZ_MARCAS || "./ticketz-marcas.json";

async function lerMarcas(): Promise<Record<string, string>> {
  try {
    return JSON.parse(await fs.readFile(ARQUIVO, "utf8"));
  } catch {
    return {};
  }
}

async function gravarMarcas(m: Record<string, string>): Promise<void> {
  await fs.writeFile(ARQUIVO, JSON.stringify(m, null, 2));
}

/** Roda uma tarefa: lê desde a marca, envia em lotes e avança a marca. */
export async function sincronizar<L>(crm: TicketzCrmClient, consulta: Consulta, tarefa: Tarefa<L>, inicial = new Date(Date.now() - 24 * 3600 * 1000)) {
  const marcas = await lerMarcas();
  const desde = marcas[tarefa.nome] ? new Date(marcas[tarefa.nome]) : inicial;
  const linhas = await consulta<L>(tarefa.sql, [desde]);
  if (!linhas.length) return { tarefa: tarefa.nome, enviados: 0 };
  const registros = linhas.map(tarefa.mapear).filter((r): r is CrmRecord => !!r);
  const res = await crm.sendRecords(registros);
  res.erros.forEach(e => console.warn(`[ticketz] ${tarefa.nome} recusado`, e));
  // só avança depois de enviar: se cair no meio, reenvia (reenvio é seguro)
  const maior = linhas.reduce((max, l) => (tarefa.alteradoEm(l) > max ? tarefa.alteradoEm(l) : max), desde);
  marcas[tarefa.nome] = maior.toISOString();
  await gravarMarcas(marcas);
  return { tarefa: tarefa.nome, enviados: res.gravados, recusados: res.erros.length };
}

/** Agenda várias tarefas (padrão a cada 5 min), uma por vez, sem sobrepor. */
export function agendar(crmPorTarefa: Map<Tarefa<any>, TicketzCrmClient>, consulta: Consulta, minutos = 5) {
  let rodando = false;
  const ciclo = async () => {
    if (rodando) return;
    rodando = true;
    try {
      for (const [tarefa, crm] of crmPorTarefa) {
        try {
          // eslint-disable-next-line no-await-in-loop
          console.log("[ticketz]", await sincronizar(crm, consulta, tarefa));
        } catch (e) {
          console.error(`[ticketz] ${tarefa.nome} falhou`, e);
        }
      }
    } finally {
      rodando = false;
    }
  };
  ciclo();
  return setInterval(ciclo, minutos * 60 * 1000);
}
