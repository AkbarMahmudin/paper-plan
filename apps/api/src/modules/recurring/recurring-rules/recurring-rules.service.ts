import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  ApproveOccurrenceBody,
  ApproveOccurrenceResult,
  BudgetWarning,
  CreateRecurringRuleBody,
  ListOccurrencesQuery,
  PageMeta,
  RecurringOccurrence as OccurrenceContract,
  RecurringRule as RuleContract,
  Transaction as TransactionContract,
  Transfer as TransferContract,
  UpdateRecurringRuleBody,
} from '@repo/shared-types';
import {
  addDateOnlyDays,
  addDateOnlyInterval,
  compareDateOnly,
  formatDate,
  getDateOnlyPeriod,
} from '@repo/utils';
import type {
  Budget as DbBudget,
  RecurringOccurrence as DbOccurrence,
  RecurringRule as DbRule,
  Transaction as DbTransaction,
  Transfer as DbTransfer,
} from '../../../infra/db/schema/index.js';
import { RecurringRepository } from '../recurring.repository.js';

@Injectable()
export class RecurringRulesService {
  constructor(private readonly repo: RecurringRepository) {}

  async create(body: CreateRecurringRuleBody): Promise<RuleContract> {
    await this.assertReferences(body);
    if (body.end.kind === 'until' && compareDateOnly(body.end.endDate, body.startDate) < 0) {
      throw this.validationError('end.endDate', 'Tanggal akhir tidak boleh sebelum tanggal mulai');
    }
    const created = await this.repo.createRule({
      ...body,
      toSourceId: body.type === 'transfer' ? body.toSourceId : null,
      categoryId: body.type === 'transfer' ? null : body.categoryId,
      note: body.note ?? null,
      status: 'active',
      nextDueDate: body.startDate,
    });
    return this.toRule(created);
  }

  async findAll(): Promise<RuleContract[]> {
    const rules = await this.repo.listRules();
    return rules.map((rule) => this.toRule(rule));
  }

  async update(id: string, changes: UpdateRecurringRuleBody): Promise<RuleContract> {
    const current = await this.repo.findRule(id);
    if (!current) throw new NotFoundException(`Recurring rule ${id} not found`);
    if (current.status === 'stopped') {
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Aturan yang sudah dihentikan tidak dapat diubah',
        },
      });
    }

    if (current.type === 'transfer' && changes.categoryId !== undefined) {
      throw this.validationError('categoryId', 'Transfer tidak menggunakan kategori');
    }
    if (current.type !== 'transfer' && changes.toSourceId !== undefined) {
      throw this.validationError(
        'toSourceId',
        'Income dan expense tidak menggunakan source tujuan',
      );
    }

    const sourceId = changes.sourceId ?? current.sourceId;
    const categoryId = changes.categoryId ?? current.categoryId ?? undefined;
    const toSourceId = changes.toSourceId ?? current.toSourceId ?? undefined;
    await this.assertReferences({
      type: current.type,
      sourceId,
      ...(current.type === 'transfer' ? { toSourceId: toSourceId! } : { categoryId: categoryId! }),
    } as CreateRecurringRuleBody);

    const end = changes.end ?? current.end;
    if (end.kind === 'until' && compareDateOnly(end.endDate, current.startDate) < 0) {
      throw this.validationError('end.endDate', 'Tanggal akhir tidak boleh sebelum tanggal mulai');
    }

    let nextDueDate = current.nextDueDate;
    const status = changes.status ?? current.status;
    if (status === 'active' && nextDueDate === null) {
      const latestDate = await this.repo.latestOccurrenceDate(id);
      nextDueDate = latestDate
        ? this.nextDate(current.frequency, current.startDate, latestDate)
        : current.startDate;
    }
    if (end.kind === 'until' && nextDueDate && compareDateOnly(nextDueDate, end.endDate) > 0) {
      nextDueDate = null;
    }

    const updated = await this.repo.updateRule(id, {
      ...changes,
      sourceId,
      ...(current.type === 'transfer' ? { toSourceId } : { categoryId }),
      end,
      status,
      nextDueDate,
    });
    if (!updated) throw new NotFoundException(`Recurring rule ${id} not found`);
    return this.toRule(updated);
  }

  async stop(id: string): Promise<void> {
    const stopped = await this.repo.stopRule(id);
    if (!stopped) throw new NotFoundException(`Recurring rule ${id} not found`);
  }

  async listOccurrences(query: ListOccurrencesQuery): Promise<{
    data: OccurrenceContract[];
    meta: PageMeta;
  }> {
    await this.generateDueOccurrences();
    const [total, rows] = await this.repo.listOccurrences(query);
    return {
      data: rows.map((occurrence) => this.toOccurrence(occurrence)),
      meta: { page: query.page, pageSize: query.pageSize, total },
    };
  }

  async approveOccurrence(
    id: string,
    body: ApproveOccurrenceBody,
  ): Promise<ApproveOccurrenceResult> {
    const approved = await this.repo.approveOccurrence(id, body);
    if (!approved) throw new NotFoundException(`Recurring occurrence ${id} not found`);
    const warnings =
      approved.transaction?.type === 'expense'
        ? await this.getBudgetWarnings(approved.transaction.categoryId, approved.transaction.date)
        : [];
    return {
      data: {
        occurrence: this.toOccurrence(approved.occurrence),
        transaction: approved.transaction ? this.toTransaction(approved.transaction) : null,
        transfer: approved.transfer ? this.toTransfer(approved.transfer) : null,
      },
      warnings,
    };
  }

  async skipOccurrence(id: string): Promise<OccurrenceContract> {
    const skipped = await this.repo.skipOccurrence(id);
    if (!skipped) throw new NotFoundException(`Recurring occurrence ${id} not found`);
    return this.toOccurrence(skipped);
  }

  private async generateDueOccurrences(): Promise<void> {
    const today = formatDate(new Date(), 'yyyy-MM-dd');
    const rules = await this.repo.listRules();
    for (const rule of rules) {
      if (rule.status !== 'active' || !rule.nextDueDate) continue;
      let dueDate = rule.nextDueDate;
      let count = await this.repo.countOccurrences(rule.id);
      let processed = 0;

      while (dueDate && compareDateOnly(dueDate, today) <= 0 && processed < 500) {
        if (rule.end.kind === 'until' && compareDateOnly(dueDate, rule.end.endDate) > 0) {
          await this.repo.updateRule(rule.id, { nextDueDate: null });
          break;
        }
        if (rule.end.kind === 'count' && count >= rule.end.count) {
          await this.repo.updateRule(rule.id, { nextDueDate: null });
          break;
        }

        count += 1;
        const candidateNextDate = this.nextDate(rule.frequency, rule.startDate, dueDate);
        const nextDueDate =
          (rule.end.kind === 'count' && count >= rule.end.count) ||
          (rule.end.kind === 'until' && compareDateOnly(candidateNextDate, rule.end.endDate) > 0)
            ? null
            : candidateNextDate;
        const generated = await this.repo.generateOccurrence(rule.id, dueDate, nextDueDate);
        if (!generated) break;
        dueDate = nextDueDate ?? '';
        processed += 1;
      }
    }
  }

  private nextDate(frequency: string, startDate: string, date: string): string {
    switch (frequency) {
      case 'daily':
        return addDateOnlyDays(date, 1);
      case 'weekly':
        return addDateOnlyDays(date, 7);
      case 'monthly':
        return addDateOnlyInterval(
          startDate,
          (getDateOnlyPeriod(startDate, date, 'monthly')?.index ?? 0) + 1,
          'monthly',
        );
      case 'yearly':
        return addDateOnlyInterval(
          startDate,
          (getDateOnlyPeriod(startDate, date, 'yearly')?.index ?? 0) + 1,
          'yearly',
        );
      default:
        throw new BadRequestException('Unsupported recurring frequency');
    }
  }

  private async assertReferences(body: CreateRecurringRuleBody): Promise<void> {
    const source = await this.repo.findSource(body.sourceId);
    if (!source) throw new NotFoundException(`Source ${body.sourceId} not found`);
    if (source.archivedAt) {
      throw new BadRequestException({
        error: { code: 'SOURCE_ARCHIVED', message: 'Source yang diarsipkan tidak dapat digunakan' },
      });
    }

    if (body.type === 'transfer') {
      if (body.sourceId === body.toSourceId) {
        throw new BadRequestException({
          error: { code: 'SAME_SOURCE', message: 'Source asal dan tujuan harus berbeda' },
        });
      }
      const destination = await this.repo.findSource(body.toSourceId);
      if (!destination) throw new NotFoundException(`Source ${body.toSourceId} not found`);
      if (destination.archivedAt) {
        throw new BadRequestException({
          error: {
            code: 'SOURCE_ARCHIVED',
            message: 'Source tujuan yang diarsipkan tidak dapat digunakan',
          },
        });
      }
      return;
    }

    const category = await this.repo.findCategory(body.categoryId);
    if (!category) throw new NotFoundException(`Category ${body.categoryId} not found`);
    if (category.archivedAt) {
      throw new BadRequestException({
        error: {
          code: 'CATEGORY_ARCHIVED',
          message: 'Kategori yang diarsipkan tidak dapat digunakan',
        },
      });
    }
    if (category.type !== body.type) {
      throw new BadRequestException({
        error: {
          code: 'CATEGORY_TYPE_MISMATCH',
          message: 'Jenis kategori tidak sesuai dengan recurring rule',
        },
      });
    }
  }

  private async getBudgetWarnings(categoryId: string, date: string): Promise<BudgetWarning[]> {
    const [budgets, category] = await Promise.all([
      this.repo.findBudgets(categoryId),
      this.repo.findCategory(categoryId),
    ]);
    const warnings: BudgetWarning[] = [];
    for (const budget of budgets) {
      const period = this.getBudgetPeriod(budget, date);
      if (!period) continue;
      const spent = await this.repo.sumExpenses(categoryId, period.start, period.end);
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

  private getBudgetPeriod(
    budget: DbBudget,
    date: string,
  ): { start: string; end: string; index: number } | undefined {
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
      case 'weekly':
      case 'monthly':
      case 'yearly':
        period = getDateOnlyPeriod(budget.startDate, date, budget.periodType);
        break;
      default:
        return undefined;
    }
    if (!period || !budget.repeatEnd) return undefined;
    if (budget.repeatEnd.kind === 'count' && period.index >= budget.repeatEnd.count)
      return undefined;
    if (budget.repeatEnd.kind === 'until' && compareDateOnly(date, budget.repeatEnd.endDate) > 0)
      return undefined;
    const end =
      budget.repeatEnd.kind === 'until' &&
      compareDateOnly(period.endDate, budget.repeatEnd.endDate) > 0
        ? budget.repeatEnd.endDate
        : period.endDate;
    return { start: period.startDate, end, index: period.index };
  }

  private validationError(path: string, message: string): BadRequestException {
    return new BadRequestException({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Input tidak valid',
        fields: { [path]: [message] },
      },
    });
  }

  private toRule(rule: DbRule): RuleContract {
    return RuleContract.parse({
      ...rule,
      createdAt: rule.createdAt.toISOString(),
      updatedAt: rule.updatedAt.toISOString(),
    });
  }

  private toOccurrence(occurrence: DbOccurrence): OccurrenceContract {
    return OccurrenceContract.parse(occurrence);
  }

  private toTransaction(transaction: DbTransaction) {
    return TransactionContract.parse({
      ...transaction,
      createdAt: transaction.createdAt.toISOString(),
      updatedAt: transaction.updatedAt.toISOString(),
    });
  }

  private toTransfer(transfer: DbTransfer) {
    return TransferContract.parse({
      ...transfer,
      createdAt: transfer.createdAt.toISOString(),
      updatedAt: transfer.updatedAt.toISOString(),
    });
  }
}
