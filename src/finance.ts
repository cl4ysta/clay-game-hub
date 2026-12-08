import type { Budget, Freelancer } from './types';

export type FinanceSummary = {
  total: number;
  planned: number;
  reserve: number;
  spent: number;
  spentReserve: number;
  spentPlanned: number;
  leftTotal: number;
  leftReserve: number;
};

function round(value: number) {
  return Math.round(value * 100) / 100;
}

export function hiredEstimate(rows: Pick<Freelancer, 'kind' | 'cost'>[]) {
  return round(rows.filter((row) => row.kind === 'hire').reduce((sum, row) => sum + row.cost, 0));
}

export function summarize(budget: Budget): FinanceSummary {
  const planned = round(budget.items.reduce((sum, item) => sum + item.amount, 0));
  const spent = round(budget.spends.reduce((sum, item) => sum + item.amount, 0));
  const spentReserve = round(
    budget.spends.filter((item) => item.against !== 'planned').reduce((sum, item) => sum + item.amount, 0),
  );
  const total = round(budget.total);
  const reserve = round(total - planned);
  return {
    total,
    planned,
    reserve,
    spent,
    spentReserve,
    spentPlanned: round(spent - spentReserve),
    leftTotal: round(total - spent),
    leftReserve: round(reserve - spentReserve),
  };
}
