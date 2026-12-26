import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router';
import {
  loadTransferList,
  TransferList,
  TransferLoading,
  validateTransferSearch,
} from '@/features/transfer';

export const Route = createFileRoute('/transfers')({
  validateSearch: validateTransferSearch,
  loaderDeps: ({ search }) => ({
    page: search.page,
    pageSize: search.pageSize,
    from: search.from,
    to: search.to,
    sourceId: search.sourceId,
  }),
  loader: ({ deps, abortController }) => loadTransferList(deps, abortController.signal),
  pendingMs: 200,
  pendingComponent: TransferLoading,
  component: TransfersRoute,
});

function TransfersRoute() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: '/transfers' });
  const router = useRouter();

  function handleSearchChange(changes: Partial<typeof search>) {
    void navigate({ search: (previous) => ({ ...previous, ...changes }) });
  }

  return (
    <TransferList
      {...data}
      search={search}
      onSearchChange={handleSearchChange}
      onRetry={() => void router.invalidate()}
      onSaved={() => router.invalidate()}
    />
  );
}
