import { Injectable } from '@nestjs/common';
import { categories, NewCategory, Category, transactions } from '../../infra/db/schema';
import { and, count, eq, isNotNull, isNull, SQL } from 'drizzle-orm';
import { BaseRepository } from '../../common/interfaces/base.repository';
import { ListCategoriesQuery } from '@repo/shared-types';

@Injectable()
export class CategoryRepository extends BaseRepository {
  async create(category: NewCategory): Promise<Category> {
    const [categoryCreated] = await this.db.insert(categories).values(category).returning();

    return categoryCreated;
  }

  async findAll(query: ListCategoriesQuery): Promise<Category[]> {
    const conditions: SQL[] = [];

    if (query?.type) conditions.push(eq(categories.type, query.type));

    if (!query?.includeArchived) conditions.push(isNull(categories.archivedAt));

    const where = conditions.length ? and(...conditions) : undefined;

    return this.db.select().from(categories).where(where);
  }

  async findOne(id: string): Promise<Category> {
    const [category] = await this.db.select().from(categories).where(eq(categories.id, id));

    return category;
  }

  async update(id: string, category: Partial<Category>): Promise<Partial<Category>> {
    const [categoryUpdated] = await this.db
      .update(categories)
      .set(category)
      .where(eq(categories.id, id))
      .returning();

    return categoryUpdated;
  }

  async remove(id: string): Promise<{ id: string; result: 'deleted' | 'archived' } | undefined> {
    return this.db.transaction(async (tx) => {
      const [category] = await tx
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.id, id))
        .for('update');
      if (!category) return undefined;

      const [transaction] = await tx
        .select({ id: transactions.id })
        .from(transactions)
        .where(eq(transactions.categoryId, id))
        .limit(1);

      if (transaction) {
        const [archived] = await tx
          .update(categories)
          .set({ archivedAt: new Date(), updatedAt: new Date() })
          .where(eq(categories.id, id))
          .returning({ id: categories.id });
        return archived ? { id: archived.id, result: 'archived' as const } : undefined;
      }

      const [removed] = await tx.delete(categories).where(eq(categories.id, id)).returning({
        id: categories.id,
      });
      return removed ? { id: removed.id, result: 'deleted' as const } : undefined;
    });
  }
}
