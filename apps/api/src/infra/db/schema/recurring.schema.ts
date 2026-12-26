import type { RepeatEnd } from '@repo/shared-types';
import {
  date,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { categories } from './category.schema.js';
import { sources } from './source.schema.js';
import { transactions } from './transaction.schema.js';
import { transfers } from './transfer.schema.js';

export const recurringRules = pgTable('recurring_rules', {
  id: uuid('id').primaryKey().defaultRandom(),
  type: varchar('type', { length: 20 }).notNull(),
  amount: integer('amount').notNull(),
  sourceId: uuid('source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
  toSourceId: uuid('to_source_id').references(() => sources.id, { onDelete: 'restrict' }),
  categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'restrict' }),
  note: text('note'),
  frequency: varchar('frequency', { length: 20 }).notNull(),
  mode: varchar('mode', { length: 20 }).notNull(),
  startDate: date('start_date', { mode: 'string' }).notNull(),
  end: jsonb('end').$type<RepeatEnd>().notNull(),
  status: varchar('status', { length: 20 }).notNull().default('active'),
  nextDueDate: date('next_due_date', { mode: 'string' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const recurringOccurrences = pgTable(
  'recurring_occurrences',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    recurringId: uuid('recurring_id')
      .notNull()
      .references(() => recurringRules.id, { onDelete: 'restrict' }),
    dueDate: date('due_date', { mode: 'string' }).notNull(),
    status: varchar('status', { length: 20 }).notNull(),
    pendingReason: varchar('pending_reason', { length: 40 }),
    transactionId: uuid('transaction_id').references(() => transactions.id, {
      onDelete: 'set null',
    }),
    transferId: uuid('transfer_id').references(() => transfers.id, { onDelete: 'set null' }),
  },
  (table) => [
    uniqueIndex('recurring_occurrences_rule_due_unique').on(table.recurringId, table.dueDate),
  ],
);

export type RecurringRule = typeof recurringRules.$inferSelect;
export type NewRecurringRule = typeof recurringRules.$inferInsert;
export type RecurringOccurrence = typeof recurringOccurrences.$inferSelect;
