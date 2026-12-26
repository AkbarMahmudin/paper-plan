import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router';

import {
  CategoryList,
  CategoryLoading,
  loadCategoryList,
  validateCategorySearch,
  type CategoryTypeFilter,
} from '@/features/category';

export const Route = createFileRoute('/categories')({
  validateSearch: validateCategorySearch,
  loaderDeps: ({ search }) => ({
    type: search.type,
    includeArchived: search.includeArchived,
  }),
  loader: ({ deps, abortController }) => loadCategoryList(deps, abortController.signal),
  pendingMs: 200,
  pendingComponent: CategoryLoading,
  component: CategoriesRoute,
});

function CategoriesRoute() {
  const { categories, total, error } = Route.useLoaderData();
  const { type, includeArchived } = Route.useSearch();
  const navigate = useNavigate({ from: '/categories' });
  const router = useRouter();

  function handleTypeChange(value: CategoryTypeFilter) {
    void navigate({
      search: (previous) => ({
        ...previous,
        type: value === 'all' ? undefined : value,
      }),
    });
  }

  function handleArchivedChange(value: boolean) {
    void navigate({
      search: (previous) => ({ ...previous, includeArchived: value }),
    });
  }

  return (
    <CategoryList
      categories={categories}
      total={total}
      error={error}
      type={type ?? 'all'}
      includeArchived={includeArchived}
      onTypeChange={handleTypeChange}
      onIncludeArchivedChange={handleArchivedChange}
      onRetry={() => void router.invalidate()}
      onSaved={() => router.invalidate()}
    />
  );
}
