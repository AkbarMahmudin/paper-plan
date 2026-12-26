import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  BudgetWarning,
  CreateTransactionBody,
  ListTransactionsQuery,
  PageMeta,
  PreviewTransactionBody,
  Transaction as TransactionContract,
  TransactionPreview,
  TransactionResult,
  UpdateTransactionBody,
} from '@repo/shared-types';
import { compareDateOnly, getDateOnlyPeriod } from '@repo/utils';
import type { Budget as DbBudget, Transaction as DbTransaction } from '../../infra/db/schema/index.js';
import { TransactionRepository } from './transaction.repository.js';

type BudgetPeriod = { start: string; end: string; index: number };

@Injectable()
export class TransactionService {
  constructor(private readonly repo: TransactionRepository) {}

  async create(body: CreateTransactionBody): Promise<TransactionResult> {
    await this.assertReferences(body.type, body.sourceId, body.categoryId);
    const created = await this.repo.create({ ...body, note: body.note ?? null });
    return {
      data: this.toTransaction(created),
      warnings:
        body.type === 'expense'
          ? await this.getWarnings(body.categoryId, body.date, body.amount, created.id)
          : [],
    };
  }

  async findAll(query: ListTransactionsQuery): Promise<{
    data: TransactionContract[];
    meta: PageMeta;
  }> {
    const [total, rows] = await this.repo.findAll(query);
    return {
      data: rows.map((row) => this.toTransaction(row)),
      meta: { page: query.page, pageSize: query.pageSize, total },
    };
  }

  async update(id: string, changes: UpdateTransactionBody): Promise<TransactionResult> {
    const current = await this.repo.findOne(id);
    if (!current) throw new NotFoundException(`Transaction ${id} not found`);
    const next = {
      sourceId: changes.sourceId ?? current.sourceId,
      categoryId: changes.categoryId ?? current.categoryId,
      date: changes.date ?? current.date,
      amount: changes.amount ?? current.amount,
    };
    await this.assertReferences(current.type, next.sourceId, next.categoryId);

    const updated = await this.repo.update(id, changes);
    if (!updated) throw new NotFoundException(`Transaction ${id} not found`);
    return {
      data: this.toTransaction(updated),
      warnings:
        updated.type === 'expense'
          ? await this.getWarnings(updated.categoryId, updated.date, updated.amount, updated.id)
          : [],
    };
  }

  async remove(id: string): Promise<void> {
    const removed = await this.repo.remove(id);
    if (!removed) throw new NotFoundException(`Transaction ${id} not found`);
  }

  async preview(body: PreviewTransactionBody): Promise<TransactionPreview> {
    await this.assertReferences(body.type, body.sourceId, body.categoryId);

    const source = await this.repo.findSource(body.sourceId);
    if (!source) throw new NotFoundException(`Source ${body.sourceId} not found`);

    const previous = body.excludeTransactionId
      ? await this.repo.findTransactionSourceEffect(body.excludeTransactionId)
      : undefined;

    if (body.excludeTransactionId && !previous) {
      throw new NotFoundException(`Transaction ${body.excludeTransactionId} not found`);
    }

    if (previous && previous.type !== body.type) {
      throw new BadRequestException({
        error: { code: 'VALIDATION_ERROR', message: 'Jenis transaksi tidak dapat diubah' },
      });
    }

    const oldEffect =
      previous?.sourceId === body.sourceId ? this.effect(previous.type, previous.amount) : 0;
    const availableBalanceAfter =
      source.availableBalance - oldEffect + this.effect(body.type, body.amount);

    return {
      availableBalanceAfter,
      warnings:
        body.type === 'expense'
          ? await this.getWarnings(
              body.categoryId,
              body.date,
              body.amount,
              body.excludeTransactionId,
            )
          : [],
    };
  }

  private async assertReferences(
    type: string,
    sourceId: string,
    categoryId: string,
  ): Promise<void> {
    const [source, category] = await Promise.all([
      this.repo.findSource(sourceId),
      this.repo.findCategory(categoryId),
    ]);
    if (!source) throw new NotFoundException(`Source ${sourceId} not found`);
    if (source.archivedAt) {
      throw new BadRequestException({
        error: { code: 'SOURCE_ARCHIVED', message: 'Source yang diarsipkan tidak dapat digunakan' },
      });
    }
    if (!category) throw new NotFoundException(`Category ${categoryId} not found`);
    if (category.archivedAt) {
      throw new BadRequestException({
        error: {
          code: 'CATEGORY_ARCHIVED',
          message: 'Kategori yang diarsipkan tidak dapat digunakan',
        },
      });
    }
    if (category.type !== type) {
      throw new BadRequestException({
        error: {
          code: 'CATEGORY_TYPE_MISMATCH',
          message: 'Jenis kategori tidak sesuai dengan transaksi',
        },
      });
    }
  }

  private async getWarnings(
    categoryId: string,
    date: string,
    amount: number,
    excludeId?: string,
  ): Promise<BudgetWarning[]> {
    const [budgets, category] = await Promise.all([
      this.repo.findBudgets(categoryId),
      this.repo.findCategory(categoryId),
    ]);
    const warnings: BudgetWarning[] = [];
    for (const budget of budgets) {
      const period = this.getBudgetPeriod(budget, date);
      if (!period) continue;
      const spent =
        (await this.repo.sumExpenses(categoryId, period.start, period.end, excludeId)) + amount;
      if (spent * 100 < budget.limitAmount * 80) continue;
      warnings.push({
        budgetId: budget.id,
        level: spent > budget.limitAmount ? 'exceeded' : 'warning',
        category: category?.name ?? '',
        periodStart: period.start,
        periodEnd: period.end,
        limit: budget.limitAmount,
        spent,
        over: Math.max(0, spent - budget.limitAmount),
      });
    }
    return warnings;
  }

  private getBudgetPeriod(budget: DbBudget, date: string): BudgetPeriod | undefined {
    if (budget.periodType === 'once') {
      if (
        !budget.endDate ||
        compareDateOnly(date, budget.startDate) < 0 ||
        compareDateOnly(date, budget.endDate) > 0
      )
        return undefined;
      return { start: budget.startDate, end: budget.endDate, index: 0 };
    }

    let period: ReturnType<typeof getDateOnlyPeriod>;
    switch (budget.periodType) {
      case 'daily':
        period = getDateOnlyPeriod(budget.startDate, date, 'daily');
        break;
      case 'weekly':
        period = getDateOnlyPeriod(budget.startDate, date, 'weekly');
        break;
      case 'monthly':
        period = getDateOnlyPeriod(budget.startDate, date, 'monthly');
        break;
      case 'yearly':
        period = getDateOnlyPeriod(budget.startDate, date, 'yearly');
        break;
      default:
        return undefined;
    }

    if (!period) return undefined;
    const repeatEnd = budget.repeatEnd;
    if (!repeatEnd) return undefined;
    if (repeatEnd.kind === 'count' && period.index >= repeatEnd.count) return undefined;
    if (repeatEnd.kind === 'until' && compareDateOnly(date, repeatEnd.endDate) > 0)
      return undefined;
    const periodEnd =
      repeatEnd.kind === 'until' && compareDateOnly(period.endDate, repeatEnd.endDate) > 0
        ? repeatEnd.endDate
        : period.endDate;
    return { start: period.startDate, end: periodEnd, index: period.index };
  }

  private effect(type: string, amount: number): number {
    return type === 'income' ? amount : -amount;
  }

  private toTransaction(transaction: DbTransaction): TransactionContract {
    return TransactionContract.parse({
      ...transaction,
      createdAt: transaction.createdAt.toISOString(),
      updatedAt: transaction.updatedAt.toISOString(),
    });
  }
}
