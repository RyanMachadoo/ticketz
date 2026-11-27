/**
 * Cliente do CRM do ticketz (fase 4 — conectores).
 *
 * Para usar no API interno da Francauto Labs. Sem dependências: usa o fetch
 * do Node 18+. Cada fonte (Bravos, Newcon, Locadora...) tem o SEU token,
 * gerado em ticketz › Fontes de dados (CRM).
 *
 *   const crm = new TicketzCrmClient({
 *     baseUrl: process.env.TICKETZ_URL!,          // ex.: https://.../backend
 *     token: process.env.TICKETZ_TOKEN_BRAVOS!
 *   });
 *   await crm.ping();
 *   await crm.sendRecords([{ tipo: "os", id: "OS-1", numero: "5516...", titulo: "O.S 1" }]);
 *
 * Regras do contrato (detalhes no documento .docx desta pasta):
 *  - registro = tipo + id (único por fonte). Reenviar o mesmo id ATUALIZA.
 *  - envie sempre o registro COMPLETO: campos omitidos são limpos.
 *  - "evento" (opcional) dispara os fluxos com esse código UMA vez por
 *    registro. Para repetir (ex.: parcela atrasada todo mês) use chaveEvento.
 *  - cliente: CPF/CNPJ tem prioridade; telefone cria o contato se preciso.
 */

export type Kind = "veiculo" | "venda" | "os" | "cota" | "locacao" | string;

export interface CrmRecord {
  tipo: Kind;
  id: string;
  titulo: string;
  numero?: string; // telefone com DDD (com ou sem 55)
  documento?: string; // CPF/CNPJ, com ou sem máscara
  nome?: string; // usado só se o contato for criado agora
  subtitulo?: string;
  status?: string;
  data?: string; // ISO 8601 ou dd/mm/aaaa [hh:mm] (Brasília)
  valor?: number | string;
  campos?: Record<string, string | number | boolean | null>; // aparece na tela
  dados?: Record<string, unknown>; // só para fluxos/condições (até 20 KB)
  link?: string; // http(s) para abrir no sistema
  evento?: string; // ex.: "os_encerrada"
  dataEvento?: string; // base das esperas "a partir do evento"
  chaveEvento?: string; // permite repetir o mesmo evento no mesmo registro
}

export interface CrmEvent {
  evento: string;
  numero?: string;
  documento?: string;
  nome?: string;
  dataEvento?: string;
  externalRef?: string; // mesma referência nunca dispara o mesmo fluxo 2x
  dados?: Record<string, unknown>;
}

export interface SendResult {
  recebidos: number;
  gravados: number;
  erros: { indice: number; tipo: string | null; id: string | null; erros: string[] }[];
  resultados: {
    tipo: string;
    id: string;
    acao: "criado" | "atualizado" | "sem_alteracao";
    contatoId: number | null;
    avisos?: string[];
    fluxos?: { iniciados: unknown[]; ignorados: unknown[] };
  }[];
}

export interface ClientOptions {
  baseUrl: string;
  token: string;
  timeoutMs?: number; // padrão 15 s
  maxRetries?: number; // padrão 4 (rede, 429 e 5xx)
  batchSize?: number; // padrão 200 (o servidor aceita até 500)
  logger?: (msg: string) => void;
}

export class TicketzCrmError extends Error {
  constructor(message: string, public status?: number, public body?: unknown) {
    super(message);
    this.name = "TicketzCrmError";
  }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export class TicketzCrmClient {
  private readonly base: string;

  private readonly opts: Required<Omit<ClientOptions, "logger">> & { logger: (m: string) => void };

  constructor(options: ClientOptions) {
    if (!options.baseUrl || !options.token) throw new Error("baseUrl e token são obrigatórios");
    this.base = options.baseUrl.replace(/\/+$/, "");
    this.opts = {
      baseUrl: this.base,
      token: options.token,
      timeoutMs: options.timeoutMs ?? 15000,
      maxRetries: options.maxRetries ?? 4,
      batchSize: Math.min(options.batchSize ?? 200, 500),
      logger: options.logger ?? (() => undefined)
    };
  }

  /** Confere token e fonte. */
  ping(): Promise<{ ok: boolean; fonte: string; nome: string }> {
    return this.request("GET", "/integrations/ping");
  }

  /** Cria/atualiza registros em lotes; erros de validação vêm em `erros`. */
  async sendRecords(records: CrmRecord[]): Promise<SendResult> {
    const total: SendResult = { recebidos: 0, gravados: 0, erros: [], resultados: [] };
    for (let i = 0; i < records.length; i += this.opts.batchSize) {
      const chunk = records.slice(i, i + this.opts.batchSize);
      // eslint-disable-next-line no-await-in-loop
      const res: SendResult = await this.request("POST", "/integrations/records", { registros: chunk });
      total.recebidos += res.recebidos;
      total.gravados += res.gravados;
      total.erros.push(...res.erros.map(e => ({ ...e, indice: e.indice + i })));
      total.resultados.push(...res.resultados);
    }
    if (total.erros.length) this.opts.logger(`[ticketz] ${total.erros.length} registro(s) recusado(s)`);
    return total;
  }

  /** Remove registros (ex.: O.S cancelada/excluída). */
  async removeRecords(refs: { tipo: Kind; id: string }[]): Promise<{ recebidos: number; removidos: number }> {
    let removidos = 0;
    for (let i = 0; i < refs.length; i += this.opts.batchSize) {
      // eslint-disable-next-line no-await-in-loop
      const res = await this.request("POST", "/integrations/records/remove", {
        registros: refs.slice(i, i + this.opts.batchSize)
      });
      removidos += res.removidos;
    }
    return { recebidos: refs.length, removidos };
  }

  /** Evento sem registro (ex.: aniversário de compra, NPS). */
  sendEvent(event: CrmEvent): Promise<unknown> {
    return this.request("POST", "/integrations/events", event);
  }

  private async request(method: string, path: string, body?: unknown): Promise<any> {
    let attempt = 0;
    for (;;) {
      attempt += 1;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), this.opts.timeoutMs);
      try {
        // eslint-disable-next-line no-await-in-loop
        const res = await fetch(this.base + path, {
          method,
          headers: { Authorization: `Bearer ${this.opts.token}`, "Content-Type": "application/json" },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: ctrl.signal
        });
        // eslint-disable-next-line no-await-in-loop
        const text = await res.text();
        let data: any = null;
        try {
          data = text ? JSON.parse(text) : null;
        } catch {
          data = text;
        }
        if (res.ok) return data;
        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || attempt > this.opts.maxRetries) {
          throw new TicketzCrmError(`ticketz respondeu ${res.status}: ${data?.error || text}`, res.status, data);
        }
        this.opts.logger(`[ticketz] ${res.status} em ${path}; tentativa ${attempt}`);
      } catch (err: any) {
        if (err instanceof TicketzCrmError) throw err;
        if (attempt > this.opts.maxRetries) throw new TicketzCrmError(`falha de rede: ${err?.message || err}`);
        this.opts.logger(`[ticketz] rede em ${path}: ${err?.message || err}; tentativa ${attempt}`);
      } finally {
        clearTimeout(timer);
      }
      // backoff: 2s, 4s, 8s, 16s (+ variação)
      // eslint-disable-next-line no-await-in-loop
      await sleep(2000 * 2 ** (attempt - 1) + Math.floor(Math.random() * 500));
    }
  }
}
