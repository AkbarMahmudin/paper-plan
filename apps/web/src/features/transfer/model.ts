import { ListTransfersQuery } from '@repo/shared-types';

export type TransferSearch = {
  page: number;
  pageSize: number;
  from?: string;
  to?: string;
  sourceId?: string;
};

export function validateTransferSearch(search: Record<string, unknown>): TransferSearch {
  const parsed = ListTransfersQuery.safeParse(search);
  return parsed.success
    ? {
        page: parsed.data.page,
        pageSize: parsed.data.pageSize,
        from: parsed.data.from,
        to: parsed.data.to,
        sourceId: parsed.data.sourceId,
      }
    : { page: 1, pageSize: 20 };
}
