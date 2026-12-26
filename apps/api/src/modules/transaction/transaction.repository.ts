import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, eq, gte, lte, ne, SQL, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { ListTransactionsQuery } from '@repo/shared-types';
import { BaseRepository } from '../../common/interfaces/base.repository.js';
import {
  budgets,
  categories,
  NewTransaction,
  Source,
  sources,
  Transaction,
  transactions,
} from '../../infra/db/schema/index.js';

type RepositoryTransaction = Parameters<Parameters<NodePgDatabase['transaction']>[0]>[0];

@Injectable()
export class TransactionRepository extends BaseRepository {
  constructor(@InjectDrizzle() db: NodePgDatabase) {
    super(db);
  }

  async create(transaction: NewTransaction): Promise<Transaction> {
    return this.withTransaction(async (tx) => {
      const deltas = new Map([
        [transaction.sourceId, this.effect(transaction.type, transaction.amount)],
      ]);
      const locked = await this.lockSources(tx, [...deltas.keys()]);
      await this.applyBalanceDeltas(tx, locked, deltas);
      const [created] = await tx.insert(transactions).values(transaction).returning();
      return created;
    });
  }

  async update(id: string, changes: Partial<NewTransaction>): Promise<Transaction | undefined> {
    return this.withTransaction(async (tx) => {
      const [previous] = await tx
        .select()
        .from(transactions)
        .where(eq(transactions.id, id))
        .for('update');
      if (!previous) return undefined;

      const updated = {
        ...previous,
        ...changes,
        sourceId: changes.sourceId ?? previous.sourceId,
        amount: changes.amount ?? previous.amount,
      };
      const deltas = new Map<string, number>();
      this.addDelta(deltas, previous.sourceId, -this.effect(previous.type, previous.amount));
      this.addDelta(deltas, updated.sourceId, this.effect(updated.type, updated.amount));
      const ids = [...deltas].filter(([, delta]) => delta !== 0).map(([sourceId]) => sourceId);
      const locked = await this.lockSources(tx, ids);
      await this.applyBalanceDeltas(tx, locked, deltas);

      const [result] = await tx
        .update(transactions)
        .set({ ...changes, updatedAt: new Date() })
        .where(eq(transactions.id, id))
        .returning();
      return result;
    });
  }

  async remove(id: string): Promise<{ id: string } | undefined> {
    return this.withTransaction(async (tx) => {
      const [previous] = await tx
        .select()
        .from(transactions)
        .where(eq(transactions.id, id))
        .for('update');
      if (!previous) return undefined;
      const deltas = new Map([[previous.sourceId, -this.effect(previous.type, previous.amount)]]);
      const locked = await this.lockSources(tx, [previous.sourceId]);
      await this.applyBalanceDeltas(tx, locked, deltas);
      const [removed] = await tx
        .delete(transactions)
        .where(eq(transactions.id, id))
        .returning({ id: transactions.id });
      return removed;
    });
  }

  async findAll(query: ListTransactionsQuery): Promise<[number, Transaction[]]> {
    const page = query.page;
    const pageSize = query.pageSize;
    const conditions: SQL[] = [];

    if (query.from) conditions.push(gte(transactions.date, query.from));

    if (query.to) conditions.push(lte(transactions.date, query.to));

    if (query.type) conditions.push(eq(transactions.type, query.type));

    if (query.categoryId) conditions.push(eq(transactions.categoryId, query.categoryId));

    if (query.sourceId) conditions.push(eq(transactions.sourceId, query.sourceId));

    const where = conditions.length ? and(...conditions) : undefined;

    const [total, rows] = await Promise.all([
      this.db
        .select({ count: count().mapWith(Number) })
        .from(transactions)
        .where(where),
      this.db
        .select()
        .from(transactions)
        .where(where)
        .orderBy(sql`${transactions.date} desc`, sql`${transactions.createdAt} desc`)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
    ]);

    return [total[0].count, rows];
  }

  async findOne(id: string): Promise<Transaction | undefined> {
    const [transaction] = await this.db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }

  async findSource(id: string): Promise<Source | undefined> {
    const [source] = await this.db.select().from(sources).where(eq(sources.id, id));
    return source;
  }

  async findCategory(id: string) {
    const [category] = await this.db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async findBudgets(categoryId: string) {
    return this.db.select().from(budgets).where(eq(budgets.categoryId, categoryId));
  }

  async sumExpenses(
    categoryId: string,
    from: string,
    to: string,
    excludeId?: string,
  ): Promise<number> {
    const conditions = [
      eq(transactions.categoryId, categoryId),
      eq(transactions.type, 'expense'),
      gte(transactions.date, from),
      lte(transactions.date, to),
    ];
    if (excludeId) conditions.push(ne(transactions.id, excludeId));
    const [row] = await this.db
      .select({ total: sql<number>`coalesce(sum(${transactions.amount}), 0)::int` })
      .from(transactions)
      .where(and(...conditions));
    return Number(row.total);
  }

  async findTransactionSourceEffect(id: string) {
    const [row] = await this.db.select().from(transactions).where(eq(transactions.id, id));
    return row;
  }

  private effect(type: string, amount: number): number {
    return type === 'income' ? amount : -amount;
  }

  private addDelta(deltas: Map<string, number>, sourceId: string, delta: number): void {
    deltas.set(sourceId, (deltas.get(sourceId) ?? 0) + delta);
  }

  private async lockSources(
    tx: RepositoryTransaction,
    ids: string[],
  ): Promise<Map<string, Source>> {
    const locked = new Map<string, Source>();
    for (const id of [...new Set(ids)].sort()) {
      const [source] = await tx.select().from(sources).where(eq(sources.id, id)).for('update');
      if (!source) throw new NotFoundException(`Source ${id} not found`);
      if (source.archivedAt) {
        throw new BadRequestException({
          error: { code: 'SOURCE_ARCHIVED', message: `Source ${id} diarsipkan` },
        });
      }
      locked.set(id, source);
    }
    return locked;
  }

  private async applyBalanceDeltas(
    tx: RepositoryTransaction,
    locked: Map<string, Source>,
    deltas: Map<string, number>,
  ): Promise<void> {
    for (const [id, delta] of deltas) {
      if (!delta) continue;
      const source = locked.get(id);
      if (!source) continue;
      if (source.balance + delta < 0 || source.availableBalance + delta < 0) {
        throw new BadRequestException({
          error: {
            code: 'INSUFFICIENT_BALANCE',
            message: `Saldo tidak mencukupi pada source ${id}`,
          },
        });
      }
      await tx
        .update(sources)
        .set({
          balance: sql`${sources.balance} + ${delta}`,
          availableBalance: sql`${sources.availableBalance} + ${delta}`,
          updatedAt: new Date(),
        })
        .where(eq(sources.id, id));
    }
  }
}
