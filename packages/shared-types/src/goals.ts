import { z } from 'zod';
import { Amount, DateOnly, Id, Money, Name, Note, Timestamp, data } from './common.js';
import { BudgetWarning, Transaction } from './transactions.js';

export const GoalStatus = z.enum(['active', 'purchased']);

export const Goal = z.object({
  id: Id,
  name: z.string(),
  targetAmount: Amount,
  targetDate: DateOnly.nullable(),
  note: z.string().nullable(),
  status: GoalStatus,
  reservedAmount: Money,
  remainingAmount: Money,
  progressPercentage: z.number().nonnegative(),
  /** Saran per siklus; `null` bila tanpa tanggal target atau sudah dibeli. */
  suggestedPerCycle: Money.nullable(),
  /** Dana tersisih per source, untuk form penarikan. */
  reservations: z.array(z.object({ sourceId: Id, amount: Money })),
  purchaseTransactionId: Id.nullable(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
});

export const CreateGoalBody = z.object({
  name: Name,
  targetAmount: Amount,
  targetDate: DateOnly.nullable().optional(),
  note: Note.nullable().optional(),
});
export const UpdateGoalBody = CreateGoalBody.partial();

/** Positif = sisihkan, negatif = tarik kembali. */
export const AllocationBody = z.object({
  sourceId: Id,
  amount: z.int().refine((v) => v !== 0, 'Nominal tidak boleh 0'),
  date: DateOnly,
});

export const PurchaseGoalBody = z.object({
  sourceId: Id,
  categoryId: Id,
  amount: Amount,
  date: DateOnly,
});
export const PurchaseGoalResult = data(z.object({ goal: Goal, transaction: Transaction })).extend({
  warnings: z.array(BudgetWarning),
});

export type Goal = z.infer<typeof Goal>;
export type CreateGoalBody = z.infer<typeof CreateGoalBody>;
export type UpdateGoalBody = z.infer<typeof UpdateGoalBody>;
export type AllocationBody = z.infer<typeof AllocationBody>;
export type PurchaseGoalBody = z.infer<typeof PurchaseGoalBody>;
