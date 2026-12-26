import { z } from 'zod';
import { BudgetUsage } from './budgets.js';
import { DateOnly, Id, Money } from './common.js';
import { Cycle } from './settings.js';
import { Transfer } from './transfers.js';

export const MonthlyReportQuery = z.object({ cycleStart: DateOnly });

export const CategoryTotal = z.object({ categoryId: Id, name: z.string(), total: Money });
export const BudgetRealization = BudgetUsage.extend({
  budgetId: Id,
  categoryId: Id,
  category: z.string(),
});
export const SourceMovement = z.object({
  sourceId: Id,
  name: z.string(),
  openingBalance: Money,
  closingBalance: Money,
});

export const MonthlyReport = z.object({
  cycle: Cycle,
  totalIncome: Money,
  totalExpense: Money,
  net: z.int(),
  expenseByCategory: z.array(CategoryTotal),
  budgets: z.array(BudgetRealization),
  sources: z.array(SourceMovement),
  transfers: z.array(Transfer),
});

export type CategoryTotal = z.infer<typeof CategoryTotal>;
export type BudgetRealization = z.infer<typeof BudgetRealization>;
export type SourceMovement = z.infer<typeof SourceMovement>;
export type MonthlyReport = z.infer<typeof MonthlyReport>;
