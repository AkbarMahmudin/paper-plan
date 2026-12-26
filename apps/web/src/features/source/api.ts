import type { BodyOf, ParamsOf, QueryOf } from '@repo/shared-types';
import { request } from '@/lib/api';

export function fetchSources(query: QueryOf<'sources.list'>, signal?: AbortSignal) {
  return request('sources.list', { query, signal });
}

export function createSource(body: BodyOf<'sources.create'>) {
  return request('sources.create', { body });
}

export function updateSource(id: string, body: BodyOf<'sources.update'>) {
  return request('sources.update', { params: { id }, body });
}

export function removeSource(id: ParamsOf<'sources.remove'>['id']) {
  return request('sources.remove', { params: { id } });
}
