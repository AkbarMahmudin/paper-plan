import { integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const sources = pgTable('sources', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 200 }).notNull(),
  type: varchar('type', { length: 200 }).notNull(),
  initialBalance: integer('initial_balance').notNull().default(0),
  balance: integer('balance').notNull().default(0),
  availableBalance: integer('available_balance').notNull().default(0),
  archivedAt: timestamp('archived_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Source = typeof sources.$inferSelect;
export type NewSource = typeof sources.$inferInsert;
