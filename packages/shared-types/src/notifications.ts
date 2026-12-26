import { z } from 'zod';
import { DateOnly, Id, PageQuery, QueryBoolean, Timestamp } from './common.js';
import { BudgetAlertLevel } from './transactions.js';

const base = {
  id: Id,
  message: z.string(),
  readAt: Timestamp.nullable(),
  resolvedAt: Timestamp.nullable(),
  createdAt: Timestamp,
};

export const Notification = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('budget'),
    budgetId: Id,
    periodStart: DateOnly,
    level: BudgetAlertLevel,
    ...base,
  }),
  z.object({ type: z.literal('reminder'), occurrenceId: Id, ...base }),
  z.object({ type: z.literal('insufficient_balance'), occurrenceId: Id, ...base }),
]);
export const ListNotificationsQuery = PageQuery.extend({ unreadOnly: QueryBoolean.optional() });

export type Notification = z.infer<typeof Notification>;
