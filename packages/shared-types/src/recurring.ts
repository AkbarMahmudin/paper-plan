import { z } from 'zod';
import {
  Amount,
  DateOnly,
  DateRangeQuery,
  Id,
  Note,
  PageQuery,
  Timestamp,
  data,
} from './common.js';
import { BudgetWarning, Transaction } from './transactions.js';
import { Transfer } from './transfers.js';

export const RecurringType = z.enum(['income', 'expense', 'transfer']);
export const Frequency = z.enum(['daily', 'weekly', 'monthly', 'yearly']);
/** `auto` = catat langsung; `reminder` = catat setelah disetujui. */
export const RecurringMode = z.enum(['auto', 'reminder']);
export const RuleStatus = z.enum(['active', 'paused', 'stopped']);
export const RepeatEnd = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('never') }),
  z.object({ kind: z.literal('until'), endDate: DateOnly }),
  z.object({ kind: z.literal('count'), count: z.int().positive() }),
]);

export const RecurringRule = z.object({
  id: Id,
  type: RecurringType,
  amount: Amount,
  sourceId: Id,
  toSourceId: Id.nullable(),
  categoryId: Id.nullable(),
  note: z.string().nullable(),
  frequency: Frequency,
  mode: RecurringMode,
  startDate: DateOnly,
  end: RepeatEnd,
  status: RuleStatus,
  nextDueDate: DateOnly.nullable(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
});

const common = {
  amount: Amount,
  sourceId: Id,
  note: Note.nullable().optional(),
  frequency: Frequency,
  mode: RecurringMode,
  startDate: DateOnly,
  end: RepeatEnd,
};
export const CreateRecurringRuleBody = z
  .discriminatedUnion('type', [
    z.object({ type: z.literal('income'), categoryId: Id, ...common }),
    z.object({ type: z.literal('expense'), categoryId: Id, ...common }),
    z.object({ type: z.literal('transfer'), toSourceId: Id, ...common }),
  ])
  .refine((v) => v.type !== 'transfer' || v.sourceId !== v.toSourceId, {
    message: 'Source asal dan tujuan harus berbeda',
    path: ['toSourceId'],
  });

/** Berlaku untuk jadwal berikutnya. `type` dan `startDate` tidak bisa diubah. */
export const UpdateRecurringRuleBody = z
  .object({
    amount: Amount,
    sourceId: Id,
    toSourceId: Id,
    categoryId: Id,
    note: Note.nullable(),
    frequency: Frequency,
    mode: RecurringMode,
    end: RepeatEnd,
    status: z.enum(['active', 'paused']),
  })
  .partial();

export const OccurrenceStatus = z.enum(['recorded', 'pending', 'skipped']);
export const PendingReason = z.enum(['approval', 'insufficient_balance']);
export const RecurringOccurrence = z.object({
  id: Id,
  recurringId: Id,
  dueDate: DateOnly,
  status: OccurrenceStatus,
  pendingReason: PendingReason.nullable(),
  transactionId: Id.nullable(),
  transferId: Id.nullable(),
});
export const ListOccurrencesQuery = PageQuery.extend(DateRangeQuery.shape).extend({
  recurringId: Id.optional(),
  status: OccurrenceStatus.optional(),
});

/** Body kosong `{}` = pakai nilai dari aturan dan tanggal jatuh tempo. */
export const ApproveOccurrenceBody = z.object({
  amount: Amount.optional(),
  date: DateOnly.optional(),
  sourceId: Id.optional(),
  toSourceId: Id.optional(),
});
export const ApproveOccurrenceResult = data(
  z.object({
    occurrence: RecurringOccurrence,
    transaction: Transaction.nullable(),
    transfer: Transfer.nullable(),
  }),
).extend({ warnings: z.array(BudgetWarning) });

export type RecurringType = z.infer<typeof RecurringType>;
export type Frequency = z.infer<typeof Frequency>;
export type RecurringMode = z.infer<typeof RecurringMode>;
export type RepeatEnd = z.infer<typeof RepeatEnd>;
export type RecurringRule = z.infer<typeof RecurringRule>;
export type CreateRecurringRuleBody = z.infer<typeof CreateRecurringRuleBody>;
export type UpdateRecurringRuleBody = z.infer<typeof UpdateRecurringRuleBody>;
export type ListOccurrencesQuery = z.infer<typeof ListOccurrencesQuery>;
export type RecurringOccurrence = z.infer<typeof RecurringOccurrence>;
export type ApproveOccurrenceBody = z.infer<typeof ApproveOccurrenceBody>;
export type ApproveOccurrenceResult = z.infer<typeof ApproveOccurrenceResult>;
