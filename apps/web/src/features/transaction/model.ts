import { ListTransactionsQuery, type FlowType } from '@repo/shared-types';

export interface TransactionSearch {
  page: number;
  pageSize: number;
  from?: string;
  to?: string;
  type?: FlowType;
  categoryId?: string;
  sourceId?: string;
}

export function validateTransactionSearch(search: Record<string, unknown>): TransactionSearch {
  const parsed = ListTransactionsQuery.safeParse(search);
  return parsed.success
    ? {
        page: parsed.data.page,
        pageSize: parsed.data.pageSize,
        from: parsed.data.from,
        to: parsed.data.to,
        type: parsed.data.type,
        categoryId: parsed.data.categoryId,
        sourceId: parsed.data.sourceId,
      }
    : { page: 1, pageSize: 20 };
}
