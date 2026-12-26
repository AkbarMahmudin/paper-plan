import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router';
import { BudgetList, BudgetLoading, loadBudgetList, validateBudgetSearch } from '@/features/budget';

export const Route = createFileRoute('/budgets')({
  validateSearch: validateBudgetSearch,
  loaderDeps: ({ search }) => ({ categoryId: search.categoryId }),
  loader: ({ deps, abortController }) => loadBudgetList(deps, abortController.signal),
  pendingMs: 200,
  pendingComponent: BudgetLoading,
  component: BudgetsRoute,
});

function BudgetsRoute() {
  const { budgets, categories, error } = Route.useLoaderData();
  const { categoryId } = Route.useSearch();
  const navigate = useNavigate({ from: '/budgets' });
  const router = useRouter();

  function handleCategoryChange(nextCategoryId?: string) {
    void navigate({ search: (previous) => ({ ...previous, categoryId: nextCategoryId }) });
  }

  return (
    <BudgetList
      budgets={budgets}
      categories={categories}
      error={error}
      categoryId={categoryId}
      onCategoryChange={handleCategoryChange}
      onRetry={() => void router.invalidate()}
      onSaved={() => router.invalidate()}
    />
  );
}
