import type {
  DailyExpense,
  ExpenseAnalysisData,
  ExpenseAnalysisView,
  ExpenseCategory,
  ExpenseGroup,
  ExpenseGroupId,
  GroupShare,
  RankedCategory,
} from './expense-analysis.models';

const DEFAULT_RANKING_LIMIT = 5;
const BPS_TOTAL = 10000;

/** Valor negativo ou nao finito conta como 0. */
function safeCents(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function sumCents(items: readonly { readonly amountCents: number }[]): number {
  return items.reduce((acc, item) => acc + safeCents(item.amountCents), 0);
}

/**
 * Soma de todas as categorias, inclusive as de `groupId` orfao (sem grupo
 * correspondente em `groups`); por isso pode divergir da soma dos grupos
 * (ver `groupTotals`).
 */
export function totalExpensesCents(categories: readonly ExpenseCategory[]): number {
  return sumCents(categories);
}

/**
 * Total por grupo, na ordem de `groups`. Categoria com `groupId` orfao (sem grupo
 * correspondente) e ignorada aqui: entra em `totalExpensesCents`, mas nao em
 * nenhum grupo, entao a soma dos grupos e o total geral podem divergir.
 */
export function groupTotals(
  groups: readonly ExpenseGroup[],
  categories: readonly ExpenseCategory[],
): { id: ExpenseGroupId; amountCents: number }[] {
  return groups.map((group) => ({
    id: group.id,
    amountCents: sumCents(categories.filter((c) => c.groupId === group.id)),
  }));
}

/**
 * Percentual por grupo em basis points inteiros, pelo metodo do maior resto:
 * `floor(a*10000/total)`; os bps faltantes (`10000 - soma dos floors`) vao +1 a +1
 * aos itens de maior resto `(a*10000) % total`.
 * Desempate deterministico: resto desc, depois amountCents desc, depois indice
 * de entrada asc. `amountCents` negativo ou nao finito e tratado como 0.
 * Total <= 0: `percentBps` e `percent` sao null em todos.
 * O total usado e a soma dos grupos: categoria com `groupId` orfao nao entra nos
 * grupos, e a soma dos `percentBps` continua 10000 (quando o total dos grupos > 0).
 */
export function computeGroupShares(
  groups: readonly ExpenseGroup[],
  categories: readonly ExpenseCategory[],
): GroupShare[] {
  const totals = groupTotals(groups, categories);
  const total = totals.reduce((acc, t) => acc + t.amountCents, 0);

  if (total <= 0) {
    return groups.map((group, i) => ({
      id: group.id,
      name: group.name,
      tone: group.tone,
      amountCents: totals[i].amountCents,
      percentBps: null,
      percent: null,
    }));
  }

  const parts = totals.map((t, index) => ({
    index,
    amountCents: t.amountCents,
    floor: Math.floor((t.amountCents * BPS_TOTAL) / total),
    remainder: (t.amountCents * BPS_TOTAL) % total,
  }));

  const missing = BPS_TOTAL - parts.reduce((acc, p) => acc + p.floor, 0);
  const bps = parts.map((p) => p.floor);
  [...parts]
    .sort(
      (a, b) =>
        b.remainder - a.remainder || b.amountCents - a.amountCents || a.index - b.index,
    )
    .slice(0, missing)
    .forEach((p) => {
      bps[p.index] += 1;
    });

  return groups.map((group, i) => ({
    id: group.id,
    name: group.name,
    tone: group.tone,
    amountCents: totals[i].amountCents,
    percentBps: bps[i],
    percent: bps[i] / 100,
  }));
}

export function resultCents(depositsCents: number, expensesCents: number): number {
  return depositsCents - expensesCents;
}

/**
 * Taxa percentual `numerador / denominador * 100` com 2 casas decimais.
 * Denominador <= 0 ou nao finito => null. Numerador negativo ou nao finito conta
 * como 0 (resultado 0 positivo, nunca -0). O bps `numerador*10000/denominador` e
 * arredondado half-up (`Math.round`) para inteiro e dividido por 100.
 * Sem clamp acima de 100 (ex.: 150 quando numerador > denominador).
 */
function ratePercent(numerator: number, denominator: number): number | null {
  if (!Number.isFinite(denominator) || denominator <= 0) return null;
  return Math.round((safeCents(numerator) * BPS_TOTAL) / denominator) / 100;
}

/**
 * Percentual da renda usado pelas despesas (`expensesCents / depositsCents`).
 * Depositos <= 0 ou nao finitos => null; despesas negativas/nao finitas contam
 * como 0; arredondamento half-up para 2 casas; sem clamp acima de 100
 * (ex.: despesas 2000 e depositos 1000 => 200).
 */
export function incomeUsedPercent(expensesCents: number, depositsCents: number): number | null {
  return ratePercent(expensesCents, depositsCents);
}

/**
 * Percentual dos gastos fixos sobre as despesas (`fixed / expensesCents`).
 * Despesas <= 0 ou nao finitas => null; fixos negativos/nao finitos contam como 0;
 * arredondamento half-up para 2 casas; sem clamp acima de 100
 * (ex.: fixos 150 e despesas 100 => 150).
 */
export function fixedSharePercent(
  fixedExpensesCents: number,
  expensesCents: number,
): number | null {
  return ratePercent(fixedExpensesCents, expensesCents);
}

/**
 * Categorias `reviewable` com valor > 0, por amountCents desc e nome asc
 * (pt-BR) no empate. `limit` invalido (nao inteiro, negativo, NaN ou Infinity)
 * vira 5. Nao muta a entrada.
 */
export function rankReviewable(
  categories: readonly ExpenseCategory[],
  limit: number = DEFAULT_RANKING_LIMIT,
): RankedCategory[] {
  const safeLimit = Number.isInteger(limit) && limit >= 0 ? limit : DEFAULT_RANKING_LIMIT;
  return categories
    .filter((c) => c.reviewable === true && c.amountCents > 0)
    .map((c) => ({ name: c.name, groupId: c.groupId, amountCents: c.amountCents }))
    .sort((a, b) => b.amountCents - a.amountCents || a.name.localeCompare(b.name, 'pt-BR'))
    .slice(0, safeLimit);
}

/** Dia de maior amountCents > 0; empate => menor dia; sem gastos => null. */
export function findPeakDay(daily: readonly DailyExpense[]): number | null {
  let peak: DailyExpense | null = null;
  for (const d of daily) {
    if (!(d.amountCents > 0)) continue;
    if (
      peak === null ||
      d.amountCents > peak.amountCents ||
      (d.amountCents === peak.amountCents && d.day < peak.day)
    ) {
      peak = d;
    }
  }
  return peak === null ? null : peak.day;
}

export function daysWithExpenses(daily: readonly DailyExpense[]): number[] {
  return daily
    .filter((d) => d.amountCents > 0)
    .map((d) => d.day)
    .sort((a, b) => a - b);
}

export function buildExpenseAnalysisView(data: ExpenseAnalysisData): ExpenseAnalysisView {
  const expensesCents = totalExpensesCents(data.categories);
  return {
    expensesCents,
    depositsCents: data.depositsCents,
    resultCents: resultCents(data.depositsCents, expensesCents),
    incomeUsedPercent: incomeUsedPercent(expensesCents, data.depositsCents),
    fixedExpensesCents: data.fixedExpensesCents,
    fixedSharePercent: fixedSharePercent(data.fixedExpensesCents, expensesCents),
    groups: computeGroupShares(data.groups, data.categories),
    ranking: rankReviewable(data.categories),
    daily: data.daily,
    peakDay: findPeakDay(data.daily),
    daysWithExpenses: daysWithExpenses(data.daily),
    monthLabel: data.monthLabel,
  };
}
