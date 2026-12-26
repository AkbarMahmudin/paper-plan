import type { Category, Source, Transaction } from '@repo/shared-types';
import { getErrorMessage } from '@/lib/api';
import { fetchTransactionCategories, fetchTransactions, fetchTransactionSources } from './api';
import type { TransactionSearch } from './model';

export interface TransactionListData {
  transactions: Transaction[];
  sources: Source[];
  categories: Category[];
  total: number;
  error: string | null;
}

export async function loadTransactionList(
  query: TransactionSearch,
  signal: AbortSignal,
): Promise<TransactionListData> {
  try {
    const [transactionResult, sourceResult, categoryResult] = await Promise.all([
      fetchTransactions(query, signal),
      fetchTransactionSources(signal),
      fetchTransactionCategories(signal),
    ]);
    return {
      transactions: transactionResult.data,
      sources: sourceResult.data,
      categories: categoryResult.data,
      total: transactionResult.meta.total,
      error: null,
    };
  } catch (cause) {
    if (signal.aborted) throw cause;
    return { transactions: [], sources: [], categories: [], total: 0, error: getErrorMessage(cause) };
  }
}
