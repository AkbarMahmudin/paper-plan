import type { Source } from '@repo/shared-types';
import { getErrorMessage } from '@/lib/api';
import { fetchSources } from './api';
import type { SourceSearch } from './model';

export interface SourceListData {
  sources: Source[];
  total: number;
  error: string | null;
}

export async function loadSourceList(
  query: SourceSearch,
  signal: AbortSignal,
): Promise<SourceListData> {
  try {
    const result = await fetchSources(query, signal);
    return { sources: result.data, total: result.data.length, error: null };
  } catch (cause) {
    if (signal.aborted) throw cause;
    return { sources: [], total: 0, error: getErrorMessage(cause) };
  }
}
