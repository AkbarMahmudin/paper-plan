import type { Budget, Category } from '@repo/shared-types';
import { getErrorMessage } from '@/lib/api';
import { fetchBudgetCategories, fetchBudgets } from './api';
import type { BudgetSearch } from './model';

export interface BudgetListData {
  budgets: Budget[];
  categories: Category[];
  error: string | null;
}

export async function loadBudgetList(
  query: BudgetSearch,
  signal: AbortSignal,
): Promise<BudgetListData> {
  try {
    const [budgetResult, categoryResult] = await Promise.all([
      fetchBudgets(query, signal),
      fetchBudgetCategories(signal),
    ]);
    return { budgets: budgetResult.data, categories: categoryResult.data, error: null };
  } catch (cause) {
    if (signal.aborted) throw cause;
    return { budgets: [], categories: [], error: getErrorMessage(cause) };
  }
}
