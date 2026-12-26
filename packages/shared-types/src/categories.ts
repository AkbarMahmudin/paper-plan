import { z } from 'zod';
import { Id, Name, PageQuery, QueryBoolean, Timestamp } from './common.js';

export const FlowType = z.enum(['income', 'expense']);
export const HexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const Category = z.object({
  id: Id,
  name: z.string(),
  type: FlowType,
  icon: z.string(),
  color: HexColor,
  archivedAt: Timestamp.nullable(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
});

export const CreateCategoryBody = z.object({
  name: Name,
  type: FlowType,
  icon: z.string().min(1).max(40),
  color: HexColor,
});
/** Jenis kategori tidak bisa diubah. */
export const UpdateCategoryBody = CreateCategoryBody.omit({ type: true })
  .partial()
  .extend({ archived: z.boolean().optional() });
export const ListCategoriesQuery = z.object({
  type: FlowType.optional(),
  includeArchived: QueryBoolean.optional(),
});

export type FlowType = z.infer<typeof FlowType>;
export type Category = z.infer<typeof Category>;
export type CreateCategoryBody = z.infer<typeof CreateCategoryBody>;
export type UpdateCategoryBody = z.infer<typeof UpdateCategoryBody>;
export type ListCategoriesQuery = z.infer<typeof ListCategoriesQuery>;
