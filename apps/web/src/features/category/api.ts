import type { BodyOf, QueryOf } from '@repo/shared-types';

import { request } from '@/lib/api';

export function fetchCategories(query: QueryOf<'categories.list'>, signal?: AbortSignal) {
  return request('categories.list', { query, signal });
}

export function createCategory(body: BodyOf<'categories.create'>) {
  return request('categories.create', { body });
}

export function updateCategory(id: string, body: BodyOf<'categories.update'>) {
  return request('categories.update', { params: { id }, body });
}

export function archiveCategory(id: string) {
  return updateCategory(id, { archived: true });
}

export function removeCategory(id: string) {
  return request('categories.remove', { params: { id } });
}
