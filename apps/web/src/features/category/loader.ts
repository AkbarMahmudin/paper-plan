import type { Category } from '@repo/shared-types';

import { getErrorMessage } from '@/lib/api';

import { fetchCategories } from './api';
import type { CategorySearch } from './model';

export interface CategoryListData {
  categories: Category[];
  total: number;
  error: string | null;
}

export async function loadCategoryList(
  query: CategorySearch,
  signal: AbortSignal,
): Promise<CategoryListData> {
  try {
    const result = await fetchCategories(query, signal);
    return { categories: result.data, total: result.meta.total, error: null };
  } catch (cause) {
    if (signal.aborted) throw cause;
    return { categories: [], total: 0, error: getErrorMessage(cause) };
  }
}
