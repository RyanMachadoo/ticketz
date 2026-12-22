import { Op } from "sequelize";
import XLSX from "xlsx";
import { Access, asWhere, dealSql } from "../AccessServices/AccessService";
import { visiblePipelines } from "../AccessServices/accessRules";
import AppError from "../../errors/AppError";
import CrmDeal from "../../models/CrmDeal";
import CrmDealEvent from "../../models/CrmDealEvent";
import CrmPipeline from "../../models/CrmPipeline";
import CrmStage from "../../models/CrmStage";
import Contact from "../../models/Contact";
import User from "../../models/User";
import { ensureDefaultPipelines } from "./PipelineService";

/**
 * Métricas do CRM (fase 3). Decisões validadas com o Ryan (27/11/2026):
 *  - período com dois modos (seletor na tela):
 *      activity = o que ACONTECEU no período (ganhos/perdidos fechados no
 *                 período, entradas nas etapas no período);
 *      cohort   = SAFRA: só negócios CRIADOS no período e até onde chegaram;
 *  - "parado" = negócio aberto sem mudar de etapa há X dias (X escolhido na
 *    tela: 3, 7, 15 ou 30);
 *  - todos os usuários veem tudo;
 *  - exportação Excel com as tabelas + aba de negócios detalhados.
 */

export type MetricsMode = "activity" | "cohort";

export interface MetricsFilters {
  from: Date;
  to: Date;
  mode: MetricsMode;
  pipelineId: number | null;
  access?: Access; // alcance de quem pediu
  stuckDays: number;
}

const DAY = 24 * 60 * 60 * 1000;
const BRT_OFFSET = "-03:00";

/** "2026-11-01" -> início do dia em Brasília; to -> fim do dia. */
export function parseFilters(q: any): MetricsFilters {
  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  const today = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  const fromStr = dateRe.test(String(q?.from || "")) ? String(q.from) : `${today.slice(0, 8)}01`;
  const toStr = dateRe.test(String(q?.to || "")) ? String(q.to) : today;
  const from = new Date(`${fromStr}T00:00:00.000${BRT_OFFSET}`);
  const to = new Date(`${toStr}T23:59:59.999${BRT_OFFSET}`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
    throw new AppError("ERR_METRICS_INVALID_PERIOD", 400);
  }
  if (to.getTime() - from.getTime() > 731 * DAY) throw new AppError("ERR_METRICS_PERIOD_TOO_LONG", 400);
  const mode: MetricsMode = q?.mode === "cohort" ? "cohort" : "activity";
  const pid = Number(q?.pipelineId);
  const stuck = Math.floor(Number(q?.stuckDays));
  return {
    from,
    to,
    mode,
    pipelineId: Number.isInteger(pid) && pid > 0 ? pid : null,
    stuckDays: stuck >= 1 && stuck <= 365 ? stuck : 7
  };
}

const num = (v: any): number => Number(v) || 0;
const round = (v: number, d = 1): number => Math.round(v * 10 ** d) / 10 ** d;
const rate = (a: number, b: number): number | null => (b > 0 ? round((a / b) * 100, 1) : null);
const inRange = (d: Date | null | undefined, f: MetricsFilters): boolean =>
  !!d && new Date(d) >= f.from && new Date(d) <= f.to;

interface DealRow {
  id: number;
  pipelineId: number;
  stageId: number;
  userId: number | null;
  contactId: number;
  title: string;
  source: string | null;
  status: string;
  value: string;
  lostReason: string | null;
  expectedCloseAt: string | null;
  createdAt: Date;
  closedAt: Date | null;
  stageEnteredAt: Date | null;
}

interface Bucket {
  created: number;
  won: number;
  lost: number;
  wonValue: number;
  lostValue: number;
  open: number;
  openValue: number;
}

const emptyBucket = (): Bucket => ({ created: 0, won: 0, lost: 0, wonValue: 0, lostValue: 0, open: 0, openValue: 0 });

const finishBucket = (b: Bucket) => ({
  ...b,
  wonValue: round(b.wonValue, 2),
  lostValue: round(b.lostValue, 2),
  openValue: round(b.openValue, 2),
  winRate: rate(b.won, b.won + b.lost),
  avgTicket: b.won ? round(b.wonValue / b.won, 2) : null
});

/**
 * Soma um negócio no balde conforme o modo:
 *  activity: criado no período; ganho/perdido FECHADO no período; aberto AGORA.
 *  cohort:   só entra se foi criado no período; ganho/perdido/aberto = status atual.
 */
function addToBucket(b: Bucket, d: DealRow, f: MetricsFilters): void {
  const created = inRange(d.createdAt, f);
  const value = num(d.value);
  if (f.mode === "cohort") {
    if (!created) return;
    b.created += 1;
    if (d.status === "won") {
      b.won += 1;
      b.wonValue += value;
    } else if (d.status === "lost") {
      b.lost += 1;
      b.lostValue += value;
    } else {
      b.open += 1;
      b.openValue += value;
    }
    return;
  }
  if (created) b.created += 1;
  if (d.status === "won" && inRange(d.closedAt, f)) {
    b.won += 1;
    b.wonValue += value;
  }
  if (d.status === "lost" && inRange(d.closedAt, f)) {
    b.lost += 1;
    b.lostValue += value;
  }
  if (d.status === "open") {
    b.open += 1;
    b.openValue += value;
  }
}

/** Negócio "conta" no período (para listas e motivos de perda). */
const isLostInPeriod = (d: DealRow, f: MetricsFilters): boolean =>
  d.status === "lost" && (f.mode === "cohort" ? inRange(d.createdAt, f) : inRange(d.closedAt, f));
const isWonInPeriod = (d: DealRow, f: MetricsFilters): boolean =>
  d.status === "won" && (f.mode === "cohort" ? inRange(d.createdAt, f) : inRange(d.closedAt, f));

const DEAL_ATTRS = [
  "id",
  "pipelineId",
  "stageId",
  "userId",
  "contactId",
  "title",
  "source",
  "status",
  "value",
  "lostReason",
  "expectedCloseAt",
  "createdAt",
  "closedAt",
  "stageEnteredAt"
];

/** Só os negócios que quem pediu a métrica enxerga (perfis, 22/12/2026). */
const scoped = (f: MetricsFilters) =>
  asWhere(f.access ? dealSql(f.access) : null);

/** Negócios que podem aparecer em alguma métrica do filtro. */
async function loadDeals(companyId: number, f: MetricsFilters): Promise<DealRow[]> {
  const where: any = {
    companyId,
    [Op.or]: [
      { createdAt: { [Op.between]: [f.from, f.to] } },
      { closedAt: { [Op.between]: [f.from, f.to] } },
      { status: "open" }
    ],
    [Op.and]: scoped(f)
  };
  if (f.pipelineId) where.pipelineId = f.pipelineId;
  return (await CrmDeal.findAll({ where, attributes: DEAL_ATTRS, raw: true })) as any;
}

interface StageEntry {
  dealId: number;
  stageId: number;
  at: Date;
}

/**
 * Funil por etapa de UM funil.
 *  activity: Entraram = negócios que entraram na etapa no período;
 *            Avançaram = desses, quantos depois chegaram a uma etapa mais à
 *            frente (ou ganho), até hoje.
 *  cohort:   Chegaram = negócios da safra que alcançaram a etapa (ou uma mais
 *            à frente); Avançaram = chegaram na próxima.
 *  Tempo médio = tempo entre entrar na etapa e sair dela (saídas no período
 *  no modo atividade; negócios da safra no modo safra).
 */
async function stageFunnel(companyId: number, pipeline: CrmPipeline, f: MetricsFilters, stuckDays: number) {
  const stages = [...(pipeline.stages || [])].sort((a, b) => a.position - b.position || a.id - b.id);
  const openStages = stages.filter(s => s.kind === "open");
  const rank = new Map<number, number>();
  openStages.forEach((s, i) => rank.set(s.id, i));
  const wonIds = new Set(stages.filter(s => s.kind === "won").map(s => s.id));
  const lostIds = new Set(stages.filter(s => s.kind === "lost").map(s => s.id));
  const stageIds = stages.map(s => s.id);
  const WON_RANK = 10_000;
  const rankOf = (sid: number): number | null => (wonIds.has(sid) ? WON_RANK : rank.has(sid) ? rank.get(sid)! : null);

  // Negócios de interesse: com entrada numa etapa deste funil no período
  // (atividade) ou criados neste funil no período (safra).
  const seedWhere: any = {
    companyId,
    toStageId: { [Op.in]: stageIds },
    createdAt: { [Op.between]: [f.from, f.to] },
    type: f.mode === "cohort" ? "created" : { [Op.in]: ["created", "stage_changed"] }
  };
  let seeds = (await CrmDealEvent.findAll({ where: seedWhere, attributes: ["dealId"], raw: true })) as any[];
  if (f.access && dealSql(f.access) && seeds.length) {
    const visible = (await CrmDeal.findAll({
      where: { companyId, id: { [Op.in]: seeds.map(s => s.dealId) }, [Op.and]: scoped(f) },
      attributes: ["id"],
      raw: true
    })) as any[];
    const ok = new Set(visible.map(d => d.id));
    seeds = seeds.filter(s => ok.has(s.dealId));
  }
  const dealIds = Array.from(new Set(seeds.map(s => s.dealId)));
  const entriesByDeal = new Map<number, StageEntry[]>();
  if (dealIds.length) {
    const all = (await CrmDealEvent.findAll({
      where: { companyId, dealId: { [Op.in]: dealIds }, type: { [Op.in]: ["created", "stage_changed"] } },
      attributes: ["dealId", "toStageId", "createdAt", "id"],
      order: [
        ["createdAt", "ASC"],
        ["id", "ASC"]
      ],
      raw: true
    })) as any[];
    all.forEach(e => {
      if (!e.toStageId) return;
      const list = entriesByDeal.get(e.dealId) || [];
      list.push({ dealId: e.dealId, stageId: e.toStageId, at: new Date(e.createdAt) });
      entriesByDeal.set(e.dealId, list);
    });
  }

  const entered = new Map<number, Set<number>>();
  const advanced = new Map<number, Set<number>>();
  const durations = new Map<number, number[]>();
  stages.forEach(s => {
    entered.set(s.id, new Set());
    advanced.set(s.id, new Set());
    durations.set(s.id, []);
  });

  entriesByDeal.forEach((list, dealId) => {
    // duração de cada passagem por etapa aberta deste funil
    list.forEach((e, i) => {
      const next = list[i + 1];
      if (!next || !rank.has(e.stageId)) return;
      const counts = f.mode === "cohort" ? true : inRange(next.at, f);
      if (counts) durations.get(e.stageId)!.push(next.at.getTime() - e.at.getTime());
    });

    if (f.mode === "activity") {
      list.forEach((e, i) => {
        if (!stageIds.includes(e.stageId) || !inRange(e.at, f)) return;
        entered.get(e.stageId)!.add(dealId);
        const r = rankOf(e.stageId);
        if (r === null || r === WON_RANK) return;
        const later = list.slice(i + 1).some(x => {
          const xr = rankOf(x.stageId);
          return xr !== null && xr > r;
        });
        if (later) advanced.get(e.stageId)!.add(dealId);
      });
    } else {
      let maxRank = -1;
      let lost = false;
      list.forEach(e => {
        const r = rankOf(e.stageId);
        if (r !== null && r > maxRank) maxRank = r;
        if (lostIds.has(e.stageId)) lost = true;
      });
      openStages.forEach(s => {
        const r = rank.get(s.id)!;
        if (maxRank >= r) entered.get(s.id)!.add(dealId);
        if (maxRank > r) advanced.get(s.id)!.add(dealId);
      });
      if (maxRank === WON_RANK) wonIds.forEach(id => entered.get(id)!.add(dealId));
      if (lost) lostIds.forEach(id => entered.get(id)!.add(dealId));
    }
  });

  // Situação atual (independe do período)
  const openNow = (await CrmDeal.findAll({
    where: { companyId, pipelineId: pipeline.id, status: "open", [Op.and]: scoped(f) },
    attributes: ["id", "stageId", "value", "stageEnteredAt"],
    raw: true
  })) as any[];
  const now = Date.now();
  const firstOpen = openStages[0];
  const firstCount = firstOpen ? entered.get(firstOpen.id)!.size : 0;
  const wonCount = Array.from(wonIds).reduce((acc, id) => acc + entered.get(id)!.size, 0);

  const rows = stages.map(s => {
    const here = openNow.filter(d => d.stageId === s.id);
    const ages = here.map(d => (now - new Date(d.stageEnteredAt || now).getTime()) / DAY);
    const dur = durations.get(s.id)!;
    const ent = entered.get(s.id)!.size;
    const adv = advanced.get(s.id)!.size;
    return {
      stageId: s.id,
      name: s.name,
      kind: s.kind,
      color: s.color,
      entered: ent,
      advanced: s.kind === "open" ? adv : null,
      conversion: s.kind === "open" ? rate(adv, ent) : null,
      avgDays: dur.length ? round(dur.reduce((a, b) => a + b, 0) / dur.length / DAY, 1) : null,
      passages: dur.length,
      openNow: s.kind === "open" ? here.length : null,
      openValue: s.kind === "open" ? round(here.reduce((a, d) => a + num(d.value), 0), 2) : null,
      avgDaysInStageNow: s.kind === "open" && ages.length ? round(ages.reduce((a, b) => a + b, 0) / ages.length, 1) : null,
      stuck: s.kind === "open" ? ages.filter(a => a >= stuckDays).length : null
    };
  });

  return {
    pipelineId: pipeline.id,
    rows,
    overallConversion: rate(wonCount, firstCount),
    base: firstCount
  };
}

export async function getCrmMetrics(companyId: number, f: MetricsFilters) {
  await ensureDefaultPipelines(companyId);
  const allowed = f.access ? visiblePipelines(f.access) : null;
  const pipelines = await CrmPipeline.findAll({
    where: allowed ? { companyId, id: { [Op.in]: allowed } } : { companyId },
    include: [{ model: CrmStage }],
    order: [
      ["position", "ASC"],
      ["id", "ASC"]
    ]
  });
  if (f.pipelineId && !pipelines.some(p => p.id === f.pipelineId)) throw new AppError("ERR_CRM_PIPELINE_NOT_FOUND", 404);

  const deals = await loadDeals(companyId, f);
  const users = (await User.findAll({ where: { companyId }, attributes: ["id", "name"], raw: true })) as any[];
  const userName = (id: number | null) => (id ? users.find(u => u.id === id)?.name || `#${id}` : null);
  const stageById = new Map<number, CrmStage>();
  pipelines.forEach(p => (p.stages || []).forEach(s => stageById.set(s.id, s)));

  // Resumo
  const total = emptyBucket();
  deals.forEach(d => addToBucket(total, d, f));
  const wonDeals = deals.filter(d => isWonInPeriod(d, f));
  const cycle = wonDeals.filter(d => d.closedAt).map(d => new Date(d.closedAt!).getTime() - new Date(d.createdAt).getTime());
  const now = Date.now();
  const stuckLimit = now - f.stuckDays * DAY;
  const stuckDeals = deals
    .filter(d => d.status === "open" && new Date(d.stageEnteredAt || d.createdAt).getTime() <= stuckLimit)
    .sort((a, b) => new Date(a.stageEnteredAt || a.createdAt).getTime() - new Date(b.stageEnteredAt || b.createdAt).getTime());

  // Atual (aberto agora) sempre é o estado de hoje, nos dois modos.
  const openNowDeals = deals.filter(d => d.status === "open");
  const summary = {
    ...finishBucket(total),
    avgCycleDays: cycle.length ? round(cycle.reduce((a, b) => a + b, 0) / cycle.length / DAY, 1) : null,
    openNow: openNowDeals.length,
    openNowValue: round(openNowDeals.reduce((a, d) => a + num(d.value), 0), 2),
    stuck: stuckDeals.length
  };

  // Por funil
  const byPipeline = pipelines
    .filter(p => !f.pipelineId || p.id === f.pipelineId)
    .map(p => {
      const b = emptyBucket();
      deals.filter(d => d.pipelineId === p.id).forEach(d => addToBucket(b, d, f));
      const open = deals.filter(d => d.pipelineId === p.id && d.status === "open");
      return {
        pipelineId: p.id,
        name: p.name,
        color: p.color,
        isActive: p.isActive,
        ...finishBucket(b),
        openNow: open.length,
        openNowValue: round(open.reduce((a, d) => a + num(d.value), 0), 2),
        stuck: open.filter(d => new Date(d.stageEnteredAt || d.createdAt).getTime() <= stuckLimit).length
      };
    })
    .filter(p => p.isActive || p.created || p.won || p.lost || p.openNow);

  // Por responsável e por origem
  const group = (key: (d: DealRow) => string) => {
    const map = new Map<string, Bucket>();
    deals.forEach(d => {
      const k = key(d);
      if (!map.has(k)) map.set(k, emptyBucket());
      addToBucket(map.get(k)!, d, f);
    });
    return map;
  };
  const byUserMap = group(d => String(d.userId || 0));
  const byUser = Array.from(byUserMap.entries())
    .map(([k, b]) => ({ userId: Number(k) || null, name: userName(Number(k) || null), ...finishBucket(b) }))
    .filter(r => r.created || r.won || r.lost || r.open)
    .sort((a, b) => b.wonValue - a.wonValue || b.won - a.won || b.created - a.created);
  const bySourceMap = group(d => d.source || "manual");
  const bySource = Array.from(bySourceMap.entries())
    .map(([k, b]) => ({ source: k, ...finishBucket(b) }))
    .filter(r => r.created || r.won || r.lost || r.open)
    .sort((a, b) => b.created - a.created || b.won - a.won);

  // Motivos de perda
  const lostMap = new Map<string, { count: number; value: number }>();
  deals
    .filter(d => isLostInPeriod(d, f))
    .forEach(d => {
      const k = String(d.lostReason || "").trim() || "";
      const cur = lostMap.get(k) || { count: 0, value: 0 };
      cur.count += 1;
      cur.value += num(d.value);
      lostMap.set(k, cur);
    });
  const lostTotal = Array.from(lostMap.values()).reduce((a, b) => a + b.count, 0);
  const lostReasons = Array.from(lostMap.entries())
    .map(([reason, v]) => ({ reason: reason || null, count: v.count, value: round(v.value, 2), share: rate(v.count, lostTotal) }))
    .sort((a, b) => b.count - a.count);

  // Parados (top 200)
  const contactIds = Array.from(new Set(stuckDeals.slice(0, 200).map(d => d.contactId)));
  const contacts = contactIds.length
    ? ((await Contact.findAll({ where: { id: { [Op.in]: contactIds } }, attributes: ["id", "name", "number"], raw: true })) as any[])
    : [];
  const stuck = stuckDeals.slice(0, 200).map(d => {
    const st = stageById.get(d.stageId);
    const c = contacts.find(x => x.id === d.contactId);
    return {
      dealId: d.id,
      title: d.title,
      contactName: c?.name || null,
      contactNumber: c?.number || null,
      pipelineId: d.pipelineId,
      pipelineName: pipelines.find(p => p.id === d.pipelineId)?.name || null,
      stageName: st?.name || null,
      userName: userName(d.userId),
      value: round(num(d.value), 2),
      days: Math.floor((now - new Date(d.stageEnteredAt || d.createdAt).getTime()) / DAY)
    };
  });

  const pipeline = f.pipelineId ? pipelines.find(p => p.id === f.pipelineId)! : null;
  const funnel = pipeline ? await stageFunnel(companyId, pipeline, f, f.stuckDays) : null;

  return {
    filters: {
      from: f.from,
      to: f.to,
      mode: f.mode,
      pipelineId: f.pipelineId,
      stuckDays: f.stuckDays
    },
    summary,
    pipelines: byPipeline,
    funnel,
    users: byUser,
    sources: bySource,
    lostReasons,
    stuck,
    stuckTotal: stuckDeals.length
  };
}

// ------------------------------------------------------------- exportação

const fmtDate = (d: any): string => {
  if (!d) return "";
  const t = new Date(d);
  if (Number.isNaN(t.getTime())) return String(d);
  return new Date(t.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ");
};

const STATUS_PT: Record<string, string> = { open: "Em andamento", won: "Ganho", lost: "Perdido" };
const KIND_PT: Record<string, string> = { open: "Em andamento", won: "Ganho", lost: "Perdido" };

/** Negócios do filtro para a aba detalhada. */
async function detailedDeals(companyId: number, f: MetricsFilters) {
  const where: any = { companyId, [Op.and]: scoped(f) };
  if (f.pipelineId) where.pipelineId = f.pipelineId;
  if (f.mode === "cohort") {
    where.createdAt = { [Op.between]: [f.from, f.to] };
  } else {
    const moved = (await CrmDealEvent.findAll({
      where: { companyId, createdAt: { [Op.between]: [f.from, f.to] }, type: { [Op.in]: ["created", "stage_changed"] } },
      attributes: ["dealId"],
      raw: true
    })) as any[];
    where[Op.or] = [
      { createdAt: { [Op.between]: [f.from, f.to] } },
      { closedAt: { [Op.between]: [f.from, f.to] } },
      { id: { [Op.in]: Array.from(new Set(moved.map(m => m.dealId))) } }
    ];
  }
  return CrmDeal.findAll({
    where,
    include: [
      { model: Contact, attributes: ["id", "name", "number"] },
      { model: CrmPipeline, attributes: ["id", "name"] },
      { model: CrmStage, attributes: ["id", "name", "kind"] },
      { model: User, attributes: ["id", "name"] }
    ],
    order: [["createdAt", "DESC"]],
    limit: 20000
  });
}

export async function exportCrmMetrics(companyId: number, f: MetricsFilters): Promise<Buffer> {
  const m = await getCrmMetrics(companyId, f);
  const wb = XLSX.utils.book_new();
  const add = (name: string, rows: any[]) => {
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ "": "Sem dados no período" }]);
    XLSX.utils.book_append_sheet(wb, ws, name);
  };
  const pct = (v: number | null) => (v === null || v === undefined ? "" : v);
  const pipelineName = f.pipelineId ? m.pipelines.find(p => p.pipelineId === f.pipelineId)?.name : "Todos";

  add("Resumo", [
    { Indicador: "Período", Valor: `${fmtDate(f.from).slice(0, 10)} a ${fmtDate(f.to).slice(0, 10)}` },
    { Indicador: "Modo", Valor: f.mode === "cohort" ? "Safra (criados no período)" : "Atividade no período" },
    { Indicador: "Funil", Valor: pipelineName },
    { Indicador: "Novos negócios", Valor: m.summary.created },
    { Indicador: "Ganhos", Valor: m.summary.won },
    { Indicador: "Perdidos", Valor: m.summary.lost },
    { Indicador: "Taxa de ganho (%)", Valor: pct(m.summary.winRate) },
    { Indicador: "Valor ganho (R$)", Valor: m.summary.wonValue },
    { Indicador: "Ticket médio (R$)", Valor: m.summary.avgTicket ?? "" },
    { Indicador: "Ciclo médio até ganhar (dias)", Valor: m.summary.avgCycleDays ?? "" },
    { Indicador: "Em andamento hoje", Valor: m.summary.openNow },
    { Indicador: "Valor em andamento hoje (R$)", Valor: m.summary.openNowValue },
    { Indicador: `Parados há ${f.stuckDays}+ dias`, Valor: m.summary.stuck }
  ]);
  add(
    "Funis",
    m.pipelines.map(p => ({
      Funil: p.name,
      Novos: p.created,
      Ganhos: p.won,
      Perdidos: p.lost,
      "Taxa de ganho (%)": pct(p.winRate),
      "Valor ganho (R$)": p.wonValue,
      "Em andamento hoje": p.openNow,
      "Valor em andamento (R$)": p.openNowValue,
      Parados: p.stuck
    }))
  );
  if (m.funnel) {
    add(
      "Etapas",
      m.funnel.rows.map(r => ({
        Etapa: r.name,
        Tipo: KIND_PT[r.kind] || r.kind,
        [f.mode === "cohort" ? "Chegaram" : "Entraram"]: r.entered,
        Avançaram: r.advanced ?? "",
        "Conversão (%)": pct(r.conversion),
        "Tempo médio na etapa (dias)": r.avgDays ?? "",
        "Abertos agora": r.openNow ?? "",
        "Valor aberto (R$)": r.openValue ?? "",
        [`Parados ${f.stuckDays}+ dias`]: r.stuck ?? ""
      }))
    );
  }
  add(
    "Vendedores",
    m.users.map(u => ({
      Responsável: u.name || "Sem responsável",
      Novos: u.created,
      Ganhos: u.won,
      Perdidos: u.lost,
      "Taxa de ganho (%)": pct(u.winRate),
      "Valor ganho (R$)": u.wonValue,
      "Ticket médio (R$)": u.avgTicket ?? "",
      "Em andamento": u.open,
      "Valor em andamento (R$)": u.openValue
    }))
  );
  add(
    "Origens",
    m.sources.map(s => ({
      Origem: s.source,
      Novos: s.created,
      Ganhos: s.won,
      Perdidos: s.lost,
      "Taxa de ganho (%)": pct(s.winRate),
      "Valor ganho (R$)": s.wonValue
    }))
  );
  add(
    "Motivos de perda",
    m.lostReasons.map(r => ({ Motivo: r.reason || "Sem motivo", Quantidade: r.count, "% das perdas": pct(r.share), "Valor (R$)": r.value }))
  );
  add(
    "Parados",
    m.stuck.map(s => ({
      Negócio: s.title,
      Contato: s.contactName || "",
      Telefone: s.contactNumber || "",
      Funil: s.pipelineName || "",
      Etapa: s.stageName || "",
      Responsável: s.userName || "",
      "Valor (R$)": s.value,
      "Dias na etapa": s.days
    }))
  );
  const deals = await detailedDeals(companyId, f);
  add(
    "Negócios",
    deals.map(d => ({
      ID: d.id,
      Título: d.title,
      Contato: d.contact?.name || "",
      Telefone: d.contact?.number || "",
      Funil: d.pipeline?.name || "",
      Etapa: d.stage?.name || "",
      Status: STATUS_PT[d.status] || d.status,
      "Valor (R$)": num(d.value),
      Responsável: d.user?.name || "",
      Origem: d.source || "",
      "Motivo da perda": d.lostReason || "",
      "Criado em": fmtDate(d.createdAt),
      "Na etapa desde": fmtDate(d.stageEnteredAt),
      "Fechado em": fmtDate(d.closedAt),
      Previsão: d.expectedCloseAt || ""
    }))
  );
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
