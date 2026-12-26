import { ListCategoriesQuery, type FlowType } from '@repo/shared-types';

export type CategoryTypeFilter = 'all' | FlowType;

export interface CategorySearch {
  type?: FlowType;
  includeArchived: boolean;
}

export function validateCategorySearch(search: Record<string, unknown>): CategorySearch {
  const parsed = ListCategoriesQuery.safeParse(search);
  return parsed.success
    ? {
        type: parsed.data.type,
        includeArchived: parsed.data.includeArchived ?? false,
      }
    : { type: undefined, includeArchived: false };
}
