import type { Source, Transfer } from '@repo/shared-types';
import { getErrorMessage } from '@/lib/api';
import { fetchTransferSources, fetchTransfers } from './api';
import type { TransferSearch } from './model';

export interface TransferListData {
  transfers: Transfer[];
  sources: Source[];
  total: number;
  error: string | null;
}

export async function loadTransferList(
  query: TransferSearch,
  signal: AbortSignal,
): Promise<TransferListData> {
  try {
    const [transferResult, sourceResult] = await Promise.all([
      fetchTransfers(query, signal),
      fetchTransferSources(signal),
    ]);
    return {
      transfers: transferResult.data,
      sources: sourceResult.data,
      total: transferResult.meta.total,
      error: null,
    };
  } catch (cause) {
    if (signal.aborted) throw cause;
    return { transfers: [], sources: [], total: 0, error: getErrorMessage(cause) };
  }
}
