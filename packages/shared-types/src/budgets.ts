import { z } from 'zod';
import { Amount, DateOnly, Id, Money, Timestamp } from './common.js';
import { RepeatEnd } from './recurring.js';

export const PeriodType = z.enum(['once', 'daily', 'weekly', 'monthly', 'yearly']);
export const UsageStatus = z.enum(['safe', 'near_limit', 'exceeded']);

export const BudgetUsage = z.object({
  periodStart: DateOnly,
  periodEnd: DateOnly,
  limit: Amount,
  spent: Money,
  /** limit - spent; negatif bila melebihi. */
  remaining: z.int(),
  percentage: z.number().nonnegative(),
  status: UsageStatus,
});

export const Budget = z.object({
  id: Id,
  categoryId: Id,
  limitAmount: Amount,
  periodType: PeriodType,
  startDate: DateOnly,
  /** Hanya untuk `once`. */
  endDate: DateOnly.nullable(),
  /** `null` untuk `once`. */
  repeatEnd: RepeatEnd.nullable(),
  /** `null` bila tidak ada periode yang sedang berjalan. */
  currentPeriod: BudgetUsage.nullable(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
});

const base = { categoryId: Id, limitAmount: Amount, startDate: DateOnly };
export const CreateBudgetBody = z
  .discriminatedUnion('periodType', [
    z.object({ periodType: z.literal('once'), endDate: DateOnly, ...base }),
    z.object({ periodType: PeriodType.exclude(['once']), repeatEnd: RepeatEnd, ...base }),
  ])
  .refine((v) => v.periodType !== 'once' || v.endDate >= v.startDate, {
    message: 'Tanggal selesai tidak boleh sebelum tanggal mulai',
    path: ['endDate'],
  });

/** Kategori tidak bisa diubah. Mengubah limit, tipe, atau tanggal mulai membuat budget baru. */
export const UpdateBudgetBody = z
  .object({
    limitAmount: Amount,
    periodType: PeriodType,
    startDate: DateOnly,
    endDate: DateOnly,
    repeatEnd: RepeatEnd,
  })
  .partial();
export const ListBudgetsQuery = z.object({ categoryId: Id.optional() });

export type PeriodType = z.infer<typeof PeriodType>;
export type UsageStatus = z.infer<typeof UsageStatus>;
export type BudgetUsage = z.infer<typeof BudgetUsage>;
export type Budget = z.infer<typeof Budget>;
export type CreateBudgetBody = z.infer<typeof CreateBudgetBody>;
export type UpdateBudgetBody = z.infer<typeof UpdateBudgetBody>;
export type ListBudgetsQuery = z.infer<typeof ListBudgetsQuery>;
