import { z } from 'zod';
import { FlowType } from './categories.js';
import {
  Amount,
  DateOnly,
  DateRangeQuery,
  Id,
  Money,
  Note,
  PageQuery,
  Timestamp,
  data,
} from './common.js';

export const Transaction = z.object({
  id: Id,
  type: FlowType,
  amount: Amount,
  date: DateOnly,
  sourceId: Id,
  categoryId: Id,
  note: z.string().nullable(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
});

export const BudgetAlertLevel = z.enum(['warning', 'exceeded']);
export const BudgetWarning = z.object({
  budgetId: Id,
  /** `warning`: 80% s.d. 100%. `exceeded`: di atas 100%. */
  level: BudgetAlertLevel,
  category: z.string(),
  periodStart: DateOnly,
  periodEnd: DateOnly,
  limit: Amount,
  spent: Money,
  /** Jumlah di atas limit; 0 untuk level `warning`. */
  over: Money,
});

export const CreateTransactionBody = z.object({
  type: FlowType,
  amount: Amount,
  date: DateOnly,
  sourceId: Id,
  categoryId: Id,
  note: Note.nullable().optional(),
});
/** Jenis transaksi tidak bisa diubah. */
export const UpdateTransactionBody = CreateTransactionBody.omit({ type: true }).partial();

export const ListTransactionsQuery = PageQuery.extend(DateRangeQuery.shape).extend({
  type: FlowType.optional(),
  categoryId: Id.optional(),
  sourceId: Id.optional(),
});

export const PreviewTransactionBody = CreateTransactionBody.extend({
  /** Isi saat mengubah transaksi, agar nilai lama tidak dihitung dua kali. */
  excludeTransactionId: Id.optional(),
});
export const TransactionPreview = z.object({
  /** Bisa negatif: artinya penyimpanan akan ditolak. */
  availableBalanceAfter: z.int(),
  warnings: z.array(BudgetWarning),
});

export const TransactionResult = data(Transaction).extend({ warnings: z.array(BudgetWarning) });

export type Transaction = z.infer<typeof Transaction>;
export type BudgetAlertLevel = z.infer<typeof BudgetAlertLevel>;
export type BudgetWarning = z.infer<typeof BudgetWarning>;
export type CreateTransactionBody = z.infer<typeof CreateTransactionBody>;
export type UpdateTransactionBody = z.infer<typeof UpdateTransactionBody>;
export type ListTransactionsQuery = z.infer<typeof ListTransactionsQuery>;
export type PreviewTransactionBody = z.infer<typeof PreviewTransactionBody>;
export type TransactionPreview = z.infer<typeof TransactionPreview>;
export type TransactionResult = z.infer<typeof TransactionResult>;
