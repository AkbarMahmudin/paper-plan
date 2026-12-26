import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ApproveOccurrenceBody, ListOccurrencesQuery } from '@repo/shared-types';
import { and, count, eq, gte, lte, SQL, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseRepository } from '../../common/interfaces/base.repository.js';
import {
  NewRecurringRule,
  NewTransaction,
  budgets,
  categories,
  recurringOccurrences,
  RecurringOccurrence,
  recurringRules,
  RecurringRule,
  Source,
  sources,
  Transaction,
  transactions,
  Transfer,
  transfers,
} from '../../infra/db/schema/index.js';

type RepositoryTransaction = Parameters<Parameters<NodePgDatabase['transaction']>[0]>[0];

export interface ApprovedOccurrence {
  occurrence: RecurringOccurrence;
  transaction: Transaction | null;
  transfer: Transfer | null;
}

@Injectable()
export class RecurringRepository extends BaseRepository {
  constructor(@InjectDrizzle() db: NodePgDatabase) {
    super(db);
  }

  async createRule(rule: NewRecurringRule): Promise<RecurringRule> {
    const [created] = await this.db.insert(recurringRules).values(rule).returning();
    return created;
  }

  async listRules(): Promise<RecurringRule[]> {
    return this.db.select().from(recurringRules).orderBy(recurringRules.createdAt);
  }

  async findRule(id: string): Promise<RecurringRule | undefined> {
    const [rule] = await this.db.select().from(recurringRules).where(eq(recurringRules.id, id));
    return rule;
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

  async updateRule(id: string, changes: Partial<RecurringRule>): Promise<RecurringRule | undefined> {
    const [updated] = await this.db
      .update(recurringRules)
      .set({ ...changes, updatedAt: new Date() })
      .where(eq(recurringRules.id, id))
      .returning();
    return updated;
  }

  async stopRule(id: string): Promise<RecurringRule | undefined> {
    return this.updateRule(id, { status: 'stopped', nextDueDate: null });
  }

  async countOccurrences(recurringId: string): Promise<number> {
    const [row] = await this.db
      .select({ count: count().mapWith(Number) })
      .from(recurringOccurrences)
      .where(eq(recurringOccurrences.recurringId, recurringId));
    return row.count;
  }

  async latestOccurrenceDate(recurringId: string): Promise<string | undefined> {
    const [row] = await this.db
      .select({ dueDate: recurringOccurrences.dueDate })
      .from(recurringOccurrences)
      .where(eq(recurringOccurrences.recurringId, recurringId))
      .orderBy(sql`${recurringOccurrences.dueDate} desc`)
      .limit(1);
    return row?.dueDate;
  }

  async generateOccurrence(
    recurringId: string,
    dueDate: string,
    nextDueDate: string | null,
  ): Promise<RecurringOccurrence | undefined> {
    return this.withTransaction(async (tx) => {
      const [rule] = await tx
        .select()
        .from(recurringRules)
        .where(eq(recurringRules.id, recurringId))
        .for('update');
      if (!rule || rule.status !== 'active' || rule.nextDueDate !== dueDate) return undefined;

      let status: RecurringOccurrence['status'] = 'pending';
      let pendingReason: RecurringOccurrence['pendingReason'] = 'approval';
      let transactionId: string | null = null;
      let transferId: string | null = null;

      if (rule.mode === 'auto') {
        const outcome = await this.recordRuleOccurrence(tx, rule, dueDate);
        if (outcome.kind === 'recorded') {
          status = 'recorded';
          pendingReason = null;
          transactionId = outcome.transactionId;
          transferId = outcome.transferId;
        } else {
          pendingReason = 'insufficient_balance';
        }
      }

      const [occurrence] = await tx
        .insert(recurringOccurrences)
        .values({ recurringId, dueDate, status, pendingReason, transactionId, transferId })
        .onConflictDoNothing()
        .returning();
      if (!occurrence) return undefined;

      await tx
        .update(recurringRules)
        .set({ nextDueDate, updatedAt: new Date() })
        .where(eq(recurringRules.id, recurringId));
      return occurrence;
    });
  }

  async listOccurrences(query: ListOccurrencesQuery): Promise<[number, RecurringOccurrence[]]> {
    const conditions: SQL[] = [];
    if (query.from) conditions.push(gte(recurringOccurrences.dueDate, query.from));
    if (query.to) conditions.push(lte(recurringOccurrences.dueDate, query.to));
    if (query.recurringId) conditions.push(eq(recurringOccurrences.recurringId, query.recurringId));
    if (query.status) conditions.push(eq(recurringOccurrences.status, query.status));
    const where = conditions.length ? and(...conditions) : undefined;
    const [total, rows] = await Promise.all([
      this.db
        .select({ count: count().mapWith(Number) })
        .from(recurringOccurrences)
        .where(where),
      this.db
        .select()
        .from(recurringOccurrences)
        .where(where)
        .orderBy(sql`${recurringOccurrences.dueDate} desc`, recurringOccurrences.id)
        .limit(query.pageSize)
        .offset((query.page - 1) * query.pageSize),
    ]);
    return [total[0].count, rows];
  }

  async skipOccurrence(id: string): Promise<RecurringOccurrence | undefined> {
    return this.withTransaction(async (tx) => {
      const [occurrence] = await tx
        .select()
        .from(recurringOccurrences)
        .where(eq(recurringOccurrences.id, id))
        .for('update');
      if (!occurrence) return undefined;
      if (occurrence.status !== 'pending') {
        throw this.alreadyResolved();
      }
      const [updated] = await tx
        .update(recurringOccurrences)
        .set({ status: 'skipped', pendingReason: null })
        .where(eq(recurringOccurrences.id, id))
        .returning();
      return updated;
    });
  }

  async approveOccurrence(id: string, body: ApproveOccurrenceBody): Promise<ApprovedOccurrence | undefined> {
    return this.withTransaction(async (tx) => {
      const [occurrence] = await tx
        .select()
        .from(recurringOccurrences)
        .where(eq(recurringOccurrences.id, id))
        .for('update');
      if (!occurrence) return undefined;
      if (occurrence.status !== 'pending') throw this.alreadyResolved();

      const [rule] = await tx
        .select()
        .from(recurringRules)
        .where(eq(recurringRules.id, occurrence.recurringId));
      if (!rule) throw new NotFoundException(`Recurring rule ${occurrence.recurringId} not found`);

      if (rule.type !== 'transfer') {
        const [category] = await tx
          .select()
          .from(categories)
          .where(eq(categories.id, rule.categoryId!));
        if (!category) throw new NotFoundException(`Category ${rule.categoryId} not found`);
        if (category.archivedAt) {
          throw new BadRequestException({
            error: { code: 'CATEGORY_ARCHIVED', message: 'Kategori yang diarsipkan tidak dapat digunakan' },
          });
        }
        if (category.type !== rule.type) {
          throw new BadRequestException({
            error: { code: 'CATEGORY_TYPE_MISMATCH', message: 'Jenis kategori tidak sesuai dengan recurring rule' },
          });
        }
      }

      const amount = body.amount ?? rule.amount;
      const date = body.date ?? occurrence.dueDate;
      const sourceId = body.sourceId ?? rule.sourceId;
      const toSourceId = body.toSourceId ?? rule.toSourceId;
      if (rule.type === 'transfer' && (!toSourceId || sourceId === toSourceId)) {
        throw new BadRequestException({
          error: { code: 'SAME_SOURCE', message: 'Source asal dan tujuan harus berbeda' },
        });
      }

      const deltas = new Map<string, number>();
      if (rule.type === 'transfer') {
        this.addDelta(deltas, sourceId, -amount);
        this.addDelta(deltas, toSourceId!, amount);
      } else {
        this.addDelta(deltas, sourceId, rule.type === 'income' ? amount : -amount);
      }
      const locked = await this.lockSources(tx, [...deltas.keys()]);
      if (!this.hasSufficientBalance(locked, deltas)) {
        const [pending] = await tx
          .update(recurringOccurrences)
          .set({ pendingReason: 'insufficient_balance' })
          .where(eq(recurringOccurrences.id, id))
          .returning();
        return { occurrence: pending, transaction: null, transfer: null };
      }
      await this.applyBalanceDeltas(tx, locked, deltas);

      let transaction: Transaction | null = null;
      let transfer: Transfer | null = null;
      if (rule.type === 'transfer') {
        [transfer] = await tx
          .insert(transfers)
          .values({ fromSourceId: sourceId, toSourceId: toSourceId!, amount, date, note: rule.note })
          .returning();
      } else {
        const transactionValues: NewTransaction = {
          type: rule.type,
          amount,
          date,
          sourceId,
          categoryId: rule.categoryId!,
          note: rule.note,
        };
        [transaction] = await tx.insert(transactions).values(transactionValues).returning();
      }

      const [updated] = await tx
        .update(recurringOccurrences)
        .set({
          status: 'recorded',
          pendingReason: null,
          transactionId: transaction?.id ?? null,
          transferId: transfer?.id ?? null,
        })
        .where(eq(recurringOccurrences.id, id))
        .returning();
      return { occurrence: updated, transaction, transfer };
    });
  }

  private async recordRuleOccurrence(
    tx: RepositoryTransaction,
    rule: RecurringRule,
    date: string,
  ): Promise<{ kind: 'recorded'; transactionId: string | null; transferId: string | null } | { kind: 'pending' }> {
    if (rule.type !== 'transfer') {
      const [category] = await tx.select().from(categories).where(eq(categories.id, rule.categoryId!));
      if (!category) throw new NotFoundException(`Category ${rule.categoryId} not found`);
      if (category.archivedAt) {
        throw new BadRequestException({
          error: { code: 'CATEGORY_ARCHIVED', message: 'Kategori yang diarsipkan tidak dapat digunakan' },
        });
      }
      if (category.type !== rule.type) {
        throw new BadRequestException({
          error: { code: 'CATEGORY_TYPE_MISMATCH', message: 'Jenis kategori tidak sesuai dengan recurring rule' },
        });
      }
    }
    const deltas = new Map<string, number>();
    if (rule.type === 'transfer') {
      if (!rule.toSourceId || rule.sourceId === rule.toSourceId) return { kind: 'pending' };
      this.addDelta(deltas, rule.sourceId, -rule.amount);
      this.addDelta(deltas, rule.toSourceId, rule.amount);
    } else {
      this.addDelta(deltas, rule.sourceId, rule.type === 'income' ? rule.amount : -rule.amount);
    }
    const locked = await this.lockSources(tx, [...deltas.keys()]);
    if (!this.hasSufficientBalance(locked, deltas)) return { kind: 'pending' };
    await this.applyBalanceDeltas(tx, locked, deltas);

    if (rule.type === 'transfer') {
      const [transfer] = await tx
        .insert(transfers)
        .values({ fromSourceId: rule.sourceId, toSourceId: rule.toSourceId!, amount: rule.amount, date, note: rule.note })
        .returning();
      return { kind: 'recorded', transactionId: null, transferId: transfer.id };
    }
    const [transaction] = await tx
      .insert(transactions)
      .values({
        type: rule.type,
        amount: rule.amount,
        date,
        sourceId: rule.sourceId,
        categoryId: rule.categoryId!,
        note: rule.note,
      })
      .returning();
    return { kind: 'recorded', transactionId: transaction.id, transferId: null };
  }

  private async lockSources(tx: RepositoryTransaction, ids: string[]): Promise<Map<string, Source>> {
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

  private hasSufficientBalance(locked: Map<string, Source>, deltas: Map<string, number>): boolean {
    for (const [id, delta] of deltas) {
      const source = locked.get(id);
      if (source && (source.balance + delta < 0 || source.availableBalance + delta < 0)) return false;
    }
    return true;
  }

  private async applyBalanceDeltas(
    tx: RepositoryTransaction,
    locked: Map<string, Source>,
    deltas: Map<string, number>,
  ): Promise<void> {
    for (const [id, delta] of deltas) {
      if (!delta || !locked.has(id)) continue;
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

  private addDelta(deltas: Map<string, number>, id: string, delta: number): void {
    deltas.set(id, (deltas.get(id) ?? 0) + delta);
  }

  private alreadyResolved(): BadRequestException {
    return new BadRequestException({
      error: { code: 'OCCURRENCE_ALREADY_RESOLVED', message: 'Occurrence sudah diselesaikan' },
    });
  }
}
