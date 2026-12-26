import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  Budget as BudgetContract,
  BudgetUsage,
  CreateBudgetBody,
  ListBudgetsQuery,
  UpdateBudgetBody,
  TIMEZONE,
} from '@repo/shared-types';
import { compareDateOnly, getDateOnlyPeriod } from '@repo/utils';
import type { Budget as DbBudget, NewBudget } from '../../infra/db/schema/index.js';
import { BudgetRepository } from './budget.repository.js';

@Injectable()
export class BudgetService {
  constructor(private readonly repo: BudgetRepository) {}

  async create(body: CreateBudgetBody): Promise<BudgetContract> {
    await this.assertExpenseCategory(body.categoryId);
    const created = await this.repo.create(this.toInsert(body));
    return this.toBudget(created);
  }

  async findAll(query: ListBudgetsQuery): Promise<BudgetContract[]> {
    const result = await this.repo.findAll(query);
    return Promise.all(result.map((budget) => this.toBudget(budget)));
  }

  async update(id: string, changes: UpdateBudgetBody): Promise<BudgetContract> {
    const current = await this.repo.findOne(id);
    if (!current) throw new NotFoundException(`Budget ${id} not found`);

    const merged = {
      categoryId: current.categoryId,
      limitAmount: changes.limitAmount ?? current.limitAmount,
      periodType: changes.periodType ?? current.periodType,
      startDate: changes.startDate ?? current.startDate,
      ...(changes.periodType === 'once' || (changes.periodType === undefined && current.periodType === 'once')
        ? { endDate: changes.endDate ?? current.endDate ?? undefined }
        : { repeatEnd: changes.repeatEnd ?? current.repeatEnd ?? undefined }),
    };
    const parsed = CreateBudgetBody.safeParse(merged);
    if (!parsed.success) {
      const fields: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) (fields[issue.path.join('.')] ??= []).push(issue.message);
      throw new BadRequestException({
        error: { code: 'VALIDATION_ERROR', message: 'Input tidak valid', fields },
      });
    }

    const updated = await this.repo.update(id, this.toInsert(parsed.data));
    if (!updated) throw new NotFoundException(`Budget ${id} not found`);
    return this.toBudget(updated);
  }

  async remove(id: string): Promise<void> {
    const removed = await this.repo.remove(id);
    if (!removed) throw new NotFoundException(`Budget ${id} not found`);
  }

  private async assertExpenseCategory(categoryId: string): Promise<void> {
    const category = await this.repo.findCategory(categoryId);
    if (!category) throw new NotFoundException(`Category ${categoryId} not found`);
    if (category.type !== 'expense') {
      throw new BadRequestException({
        error: { code: 'CATEGORY_TYPE_MISMATCH', message: 'Budget hanya dapat menggunakan kategori pengeluaran' },
      });
    }
    if (category.archivedAt) {
      throw new BadRequestException({
        error: { code: 'CATEGORY_ARCHIVED', message: 'Kategori yang diarsipkan tidak dapat digunakan' },
      });
    }
  }

  private toInsert(body: CreateBudgetBody): NewBudget {
    return {
      categoryId: body.categoryId,
      limitAmount: body.limitAmount,
      periodType: body.periodType,
      startDate: body.startDate,
      endDate: body.periodType === 'once' ? body.endDate : null,
      repeatEnd: body.periodType === 'once' ? null : body.repeatEnd,
    };
  }

  private async toBudget(budget: DbBudget): Promise<BudgetContract> {
    const period = this.currentPeriod(budget, this.today());
    let currentPeriod: BudgetUsage | null = null;
    if (period) {
      const spent = await this.repo.sumExpenses(budget.categoryId, period.start, period.end);
      const percentage = (spent / budget.limitAmount) * 100;
      currentPeriod = {
        periodStart: period.start,
        periodEnd: period.end,
        limit: budget.limitAmount,
        spent,
        remaining: budget.limitAmount - spent,
        percentage,
        status: percentage > 100 ? 'exceeded' : percentage >= 80 ? 'near_limit' : 'safe',
      };
    }
    return BudgetContract.parse({
      ...budget,
      currentPeriod,
      createdAt: budget.createdAt.toISOString(),
      updatedAt: budget.updatedAt.toISOString(),
    });
  }

  private today(): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((item) => item.type === type)?.value ?? '';
    return `${part('year')}-${part('month')}-${part('day')}`;
  }

  private currentPeriod(
    budget: DbBudget,
    today: string,
  ): { start: string; end: string } | undefined {
    if (budget.periodType === 'once') {
      if (
        !budget.endDate ||
        compareDateOnly(today, budget.startDate) < 0 ||
        compareDateOnly(today, budget.endDate) > 0
      ) {
        return undefined;
      }
      return { start: budget.startDate, end: budget.endDate };
    }

    if (
      budget.periodType !== 'daily' &&
      budget.periodType !== 'weekly' &&
      budget.periodType !== 'monthly' &&
      budget.periodType !== 'yearly'
    ) {
      return undefined;
    }
    const period = getDateOnlyPeriod(budget.startDate, today, budget.periodType);
    if (!period || !budget.repeatEnd) return undefined;
    if (budget.repeatEnd.kind === 'count' && period.index >= budget.repeatEnd.count) {
      return undefined;
    }
    if (budget.repeatEnd.kind === 'until' && compareDateOnly(today, budget.repeatEnd.endDate) > 0) {
      return undefined;
    }
    const end =
      budget.repeatEnd.kind === 'until' &&
      compareDateOnly(period.endDate, budget.repeatEnd.endDate) > 0
        ? budget.repeatEnd.endDate
        : period.endDate;
    return { start: period.startDate, end };
  }
}
