import { date, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { sources } from './source.schema.js';

export const transfers = pgTable('transfers', {
  id: uuid('id').primaryKey().defaultRandom(),
  fromSourceId: uuid('from_source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
  toSourceId: uuid('to_source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
  amount: integer('amount').notNull(),
  date: date('date', { mode: 'string' }).notNull(),
  note: text('note'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Transfer = typeof transfers.$inferSelect;
export type NewTransfer = typeof transfers.$inferInsert;
