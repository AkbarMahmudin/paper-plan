import type { BodyOf, ParamsOf, QueryOf } from '@repo/shared-types';
import { request } from '@/lib/api';

export function fetchTransfers(query: QueryOf<'transfers.list'>, signal?: AbortSignal) {
  return request('transfers.list', { query, signal });
}

export function createTransfer(body: BodyOf<'transfers.create'>) {
  return request('transfers.create', { body });
}

export function updateTransfer(id: string, body: BodyOf<'transfers.update'>) {
  return request('transfers.update', { params: { id }, body });
}

export function removeTransfer(id: ParamsOf<'transfers.remove'>['id']) {
  return request('transfers.remove', { params: { id } });
}

export function fetchTransferSources(signal?: AbortSignal) {
  return request('sources.list', { query: { includeArchived: true }, signal });
}
