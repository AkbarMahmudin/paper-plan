import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router';
import { SourceList, SourceLoading, loadSourceList, validateSourceSearch } from '@/features/source';

export const Route = createFileRoute('/sources')({
  validateSearch: validateSourceSearch,
  loaderDeps: ({ search }) => ({ includeArchived: search.includeArchived }),
  loader: ({ deps, abortController }) => loadSourceList(deps, abortController.signal),
  pendingMs: 200,
  pendingComponent: SourceLoading,
  component: SourcesRoute,
});

function SourcesRoute() {
  const { sources, total, error } = Route.useLoaderData();
  const { includeArchived } = Route.useSearch();
  const navigate = useNavigate({ from: '/sources' });
  const router = useRouter();

  function handleArchivedChange(value: boolean) {
    void navigate({ search: (previous) => ({ ...previous, includeArchived: value }) });
  }

  return (
    <SourceList
      sources={sources}
      total={total}
      error={error}
      includeArchived={includeArchived}
      onIncludeArchivedChange={handleArchivedChange}
      onRetry={() => void router.invalidate()}
      onSaved={() => router.invalidate()}
    />
  );
}
