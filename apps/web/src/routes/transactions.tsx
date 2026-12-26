import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router';
import {
  loadTransactionList,
  TransactionList,
  TransactionLoading,
  validateTransactionSearch,
} from '@/features/transaction';

export const Route = createFileRoute('/transactions')({
  validateSearch: validateTransactionSearch,
  loaderDeps: ({ search }) => ({
    page: search.page,
    pageSize: search.pageSize,
    from: search.from,
    to: search.to,
    type: search.type,
    categoryId: search.categoryId,
    sourceId: search.sourceId,
  }),
  loader: ({ deps, abortController }) => loadTransactionList(deps, abortController.signal),
  pendingMs: 200,
  pendingComponent: TransactionLoading,
  component: TransactionsRoute,
});

function TransactionsRoute() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: '/transactions' });
  const router = useRouter();

  function handleSearchChange(changes: Partial<typeof search>) {
    if (changes.type && !['income', 'expense'].includes(changes.type)) {
      changes.type = undefined;
    }

    void navigate({ search: (previous) => ({ ...previous, ...changes }) });
  }

  return (
    <TransactionList
      {...data}
      search={search}
      onSearchChange={handleSearchChange}
      onRetry={() => void router.invalidate()}
      onSaved={() => router.invalidate()}
    />
  );
}
