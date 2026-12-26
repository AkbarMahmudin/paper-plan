import { ListSourcesQuery } from '@repo/shared-types';

export interface SourceSearch {
  includeArchived: boolean;
}

export function validateSourceSearch(search: Record<string, unknown>): SourceSearch {
  const parsed = ListSourcesQuery.safeParse(search);
  return parsed.success ? { includeArchived: parsed.data.includeArchived ?? false } : { includeArchived: false };
}
