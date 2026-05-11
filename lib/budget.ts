import type { BudgetEntry } from "@/types/api";

const STARTING_BUDGET = 100;

const globalForBudget = global as unknown as {
  budgets: Map<string, BudgetEntry>;
};

if (!globalForBudget.budgets) {
  globalForBudget.budgets = new Map<string, BudgetEntry>();
}

const budgets = globalForBudget.budgets;

function getTodayUTC(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}

/** Read the current budget for an IP without deducting. */
export function getBudget(ip: string): BudgetEntry {
  const today = getTodayUTC();
  const entry = budgets.get(ip);

  if (!entry || entry.date !== today) {
    const fresh: BudgetEntry = { remaining: STARTING_BUDGET, date: today };
    budgets.set(ip, fresh);
    return fresh;
  }

  return entry;
}

/**
 * Attempt to deduct `cost` from the budget for `ip`.
 * Returns the updated entry and whether the action was allowed.
 */
export function deductBudget(
  ip: string,
  cost: number
): { entry: BudgetEntry; allowed: boolean } {
  const entry = getBudget(ip);

  if (entry.remaining < cost) {
    return { entry, allowed: false };
  }

  const updated: BudgetEntry = {
    remaining: entry.remaining - cost,
    date: entry.date,
  };
  budgets.set(ip, updated);

  return { entry: updated, allowed: true };
}
