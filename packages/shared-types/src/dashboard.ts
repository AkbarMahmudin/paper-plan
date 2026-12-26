import { z } from 'zod';
import { BudgetRealization } from './reports.js';
import { Money } from './common.js';
import { Goal } from './goals.js';
import { RecurringOccurrence } from './recurring.js';
import { Cycle } from './settings.js';
import { Transaction } from './transactions.js';

export const DashboardSummary = z.object({
  cycle: Cycle,
  totalBalance: Money,
  totalAvailableBalance: Money,
  income: Money,
  expense: Money,
  budgets: z.array(BudgetRealization),
  goals: z.array(Goal),
  recentTransactions: z.array(Transaction),
  pendingOccurrences: z.array(RecurringOccurrence),
});

export type DashboardSummary = z.infer<typeof DashboardSummary>;
