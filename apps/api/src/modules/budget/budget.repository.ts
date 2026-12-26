import { Injectable } from '@nestjs/common';
import { and, eq, gte, lte, SQL, sql } from 'drizzle-orm';
import { BaseRepository } from '../../common/interfaces/base.repository.js';
import { Budget, budgets, Category, categories, NewBudget, transactions } from '../../infra/db/schema/index.js';
import { ListBudgetsQuery } from '@repo/shared-types';

@Injectable()
export class BudgetRepository extends BaseRepository {
  async create(budget: NewBudget): Promise<Budget> {
    const [created] = await this.db.insert(budgets).values(budget).returning();
    return created;
  }

  async findAll(query: ListBudgetsQuery): Promise<Budget[]> {
    const conditions: SQL[] = [];
    if (query.categoryId) conditions.push(eq(budgets.categoryId, query.categoryId));
    return this.db
      .select()
      .from(budgets)
      .where(conditions.length ? and(...conditions) : undefined);
  }

  async findOne(id: string): Promise<Budget | undefined> {
    const [budget] = await this.db.select().from(budgets).where(eq(budgets.id, id));
    return budget;
  }

  async findCategory(id: string): Promise<Category | undefined> {
    const [category] = await this.db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async sumExpenses(categoryId: string, from: string, to: string): Promise<number> {
    const [row] = await this.db
      .select({ total: sql<number>`coalesce(sum(${transactions.amount}), 0)::int` })
      .from(transactions)
      .where(
        and(
          eq(transactions.categoryId, categoryId),
          eq(transactions.type, 'expense'),
          gte(transactions.date, from),
          lte(transactions.date, to),
        ),
      );
    return Number(row.total);
  }

  async update(id: string, changes: Partial<Budget>): Promise<Budget | undefined> {
    const [updated] = await this.db
      .update(budgets)
      .set({ ...changes, updatedAt: new Date() })
      .where(eq(budgets.id, id))
      .returning();
    return updated;
  }

  async remove(id: string): Promise<{ id: string } | undefined> {
    const [removed] = await this.db
      .delete(budgets)
      .where(eq(budgets.id, id))
      .returning({ id: budgets.id });
    return removed;
  }
}
