import type { BodyOf, ParamsOf, QueryOf } from '@repo/shared-types';
import { request } from '@/lib/api';

export function fetchTransactions(query: QueryOf<'transactions.list'>, signal?: AbortSignal) {
  return request('transactions.list', { query, signal });
}

export function fetchTransactionSources(signal?: AbortSignal) {
  return request('sources.list', { query: { includeArchived: true }, signal });
}

export function fetchTransactionCategories(signal?: AbortSignal) {
  return request('categories.list', { query: { includeArchived: true }, signal });
}

export function createTransaction(body: BodyOf<'transactions.create'>) {
  return request('transactions.create', { body });
}

export function updateTransaction(id: string, body: BodyOf<'transactions.update'>) {
  return request('transactions.update', { params: { id }, body });
}

export function previewTransaction(body: BodyOf<'transactions.preview'>) {
  return request('transactions.preview', { body });
}

export function removeTransaction(id: ParamsOf<'transactions.remove'>['id']) {
  return request('transactions.remove', { params: { id } });
}
