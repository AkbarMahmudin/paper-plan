import type { BodyOf, QueryOf } from '@repo/shared-types';
import { request } from '@/lib/api';

export function fetchBudgets(query: QueryOf<'budgets.list'>, signal?: AbortSignal) {
  return request('budgets.list', { query, signal });
}

export function fetchBudgetCategories(signal?: AbortSignal) {
  return request('categories.list', { query: { includeArchived: true }, signal });
}

export function createBudget(body: BodyOf<'budgets.create'>) {
  return request('budgets.create', { body });
}

export function updateBudget(id: string, body: BodyOf<'budgets.update'>) {
  return request('budgets.update', { params: { id }, body });
}

export function removeBudget(id: string) {
  return request('budgets.remove', { params: { id } });
}
