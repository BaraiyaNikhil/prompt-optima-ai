import type { BudgetEntry } from "@/types/api";

export const STARTING_BUDGET = process.env.STARTING_BUDGET
  ? parseInt(process.env.STARTING_BUDGET, 10)
  : 20000;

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
 * Check if the user has any budget remaining to make a request.
 */
export function hasAvailableBudget(ip: string): boolean {
  const entry = getBudget(ip);
  return entry.remaining > 0;
}

/**
 * Deduct actual token usage after an API call.
 * This may result in a negative balance if the usage exceeded the remaining budget.
 */
export function consumeBudget(ip: string, cost: number): BudgetEntry {
  const entry = getBudget(ip);
  const updated: BudgetEntry = {
    remaining: entry.remaining - cost,
    date: entry.date,
  };
  budgets.set(ip, updated);
  return updated;
}
