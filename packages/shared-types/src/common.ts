import { z } from 'zod';

export const API_PREFIX = '/api/v1';
export const TIMEZONE = 'Asia/Jakarta';
/** Wajib dikirim pada request non-GET (proteksi CSRF, pendamping cookie SameSite). */
export const CSRF_HEADER = { name: 'X-Requested-With', value: 'finance-web' } as const;

export const Id = z.uuid();
/** Tanggal kalender `YYYY-MM-DD`. */
export const DateOnly = z.iso.date();
/** Timestamp UTC ISO 8601. */
export const Timestamp = z.iso.datetime();
/** Rupiah, integer, > 0. */
export const Amount = z.int().positive();
/** Rupiah, integer, >= 0. */
export const Money = z.int().nonnegative();
export const Name = z.string().trim().min(1).max(60);
export const Note = z.string().trim().max(500);

/** Boolean dari query string; `z.coerce.boolean` salah membaca "false". */
export const QueryBoolean = z.union([
  z.boolean(),
  z.enum(['true', 'false']).transform((v) => v === 'true'),
]);

export const IdParams = z.object({ id: Id });

export const PageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export const PageMeta = z.object({ page: z.int(), pageSize: z.int(), total: z.int() });

export const DateRangeQuery = z.object({ from: DateOnly.optional(), to: DateOnly.optional() });

export const data = <T extends z.ZodType>(schema: T) => z.object({ data: schema });
export const list = <T extends z.ZodType>(item: T) => z.object({ data: z.array(item) });
export const paginated = <T extends z.ZodType>(item: T) =>
  z.object({ data: z.array(item), meta: PageMeta });

export const RemoveResult = z.object({ id: Id, result: z.enum(['deleted', 'archived']) });

export const ErrorCode = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHENTICATED',
  'INVALID_CREDENTIALS',
  'CSRF_REJECTED',
  'RATE_LIMITED',
  'NOT_FOUND',
  'DUPLICATE_NAME',
  'INSUFFICIENT_BALANCE',
  'SAME_SOURCE',
  'SOURCE_ARCHIVED',
  'CATEGORY_ARCHIVED',
  'CATEGORY_TYPE_MISMATCH',
  'IN_USE_BY_RECURRING_RULE',
  'BUDGET_OVERLAP',
  'BUDGET_START_NOT_CYCLE_START',
  'OCCURRENCE_ALREADY_RESOLVED',
  'GOAL_ALREADY_PURCHASED',
  'ALLOCATION_EXCEEDS_RESERVED',
  'INTERNAL_ERROR',
]);

export const ApiError = z.object({
  error: z.object({
    code: ErrorCode,
    message: z.string(),
    fields: z.record(z.string(), z.array(z.string())).optional(),
  }),
});

export type ErrorCode = z.infer<typeof ErrorCode>;
export type ApiError = z.infer<typeof ApiError>;
export type PageMeta = z.infer<typeof PageMeta>;
export type RemoveResult = z.infer<typeof RemoveResult>;
