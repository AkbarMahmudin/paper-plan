import { z } from 'zod';
import { Id, Money, Name, QueryBoolean, Timestamp } from './common.js';

export const SourceType = z.enum(['cash', 'bank', 'ewallet', 'other']);

export const Source = z.object({
  id: Id,
  name: z.string(),
  type: SourceType,
  initialBalance: Money,
  balance: Money,
  /** balance dikurangi dana yang disisihkan ke target. */
  availableBalance: Money,
  archivedAt: Timestamp.nullable(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
});

export const CreateSourceBody = z.object({ name: Name, type: SourceType, initialBalance: Money });
export const UpdateSourceBody = CreateSourceBody.partial().extend({
  archived: z.boolean().optional(),
});
export const ListSourcesQuery = z.object({ includeArchived: QueryBoolean.optional() });

export type SourceType = z.infer<typeof SourceType>;
export type Source = z.infer<typeof Source>;
export type CreateSourceBody = z.infer<typeof CreateSourceBody>;
export type UpdateSourceBody = z.infer<typeof UpdateSourceBody>;
export type ListSourcesQuery = z.infer<typeof ListSourcesQuery>;
