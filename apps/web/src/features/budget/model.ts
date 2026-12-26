import { ListBudgetsQuery } from '@repo/shared-types';

export interface BudgetSearch {
  categoryId?: string;
}

export function validateBudgetSearch(search: Record<string, unknown>): BudgetSearch {
  const parsed = ListBudgetsQuery.safeParse(search);
  return parsed.success ? { categoryId: parsed.data.categoryId } : {};
}
