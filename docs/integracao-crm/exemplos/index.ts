/**
 * Exemplo de inicialização no API interno: agenda as 4 tarefas a cada 5 min.
 * Troque `consulta` pelo seu pool (mysql2: (sql, p) => pool.query(sql, p).then(r => r[0])).
 */
import { agendar, Consulta, Tarefa } from "./sincronizador";
import { bravos, tarefaOS, tarefaVendas } from "./bravos";
import { newcon, tarefaCotas } from "./newcon";
import { locadora, tarefaLocacoes } from "./locadora";
import { TicketzCrmClient } from "../ticketzCrmClient";

export async function iniciarSincronizacao(consultaBravos: Consulta, consultaNewcon: Consulta) {
  await Promise.all([bravos.ping(), newcon.ping(), locadora.ping()]); // falha cedo se token/URL errados
  agendar(new Map<Tarefa<any>, TicketzCrmClient>([[tarefaOS, bravos], [tarefaVendas, bravos], [tarefaLocacoes, locadora]]), consultaBravos);
  agendar(new Map<Tarefa<any>, TicketzCrmClient>([[tarefaCotas, newcon]]), consultaNewcon);
}
