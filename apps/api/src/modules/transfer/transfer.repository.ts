import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BaseRepository } from '../../common/interfaces/base.repository.js';
import { NewTransfer, Source, sources, Transfer, transfers } from '../../infra/db/schema/index.js';
import { ListTransfersQuery } from '@repo/shared-types';
import { and, count, eq, gte, lte, or, SQL, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

type RepositoryTransaction = Parameters<Parameters<NodePgDatabase['transaction']>[0]>[0];

@Injectable()
export class TransferRepository extends BaseRepository {
  async create(transfer: NewTransfer): Promise<Transfer> {
    return this.withTransaction(async (tx) => {
      this.assertDifferentSources(transfer.fromSourceId, transfer.toSourceId);

      const deltas = new Map<string, number>([
        [transfer.fromSourceId, -transfer.amount],
        [transfer.toSourceId, transfer.amount],
      ]);
      const lockedSources = await this.lockSources(tx, [...deltas.keys()]);
      await this.applyBalanceDeltas(tx, lockedSources, deltas);

      const [transferCreated] = await tx.insert(transfers).values(transfer).returning();
      return transferCreated;
    });
  }

  async update(id: string, changes: Partial<Transfer>): Promise<Transfer | undefined> {
    return this.withTransaction(async (tx) => {
      const [previous] = await tx
        .select()
        .from(transfers)
        .where(eq(transfers.id, id))
        .for('update');
      if (!previous) return undefined;

      const updated = {
        fromSourceId: changes.fromSourceId ?? previous.fromSourceId,
        toSourceId: changes.toSourceId ?? previous.toSourceId,
        amount: changes.amount ?? previous.amount,
      };
      this.assertDifferentSources(updated.fromSourceId, updated.toSourceId);

      const deltas = new Map<string, number>();
      this.addDelta(deltas, previous.fromSourceId, previous.amount);
      this.addDelta(deltas, previous.toSourceId, -previous.amount);
      this.addDelta(deltas, updated.fromSourceId, -updated.amount);
      this.addDelta(deltas, updated.toSourceId, updated.amount);

      const changedSourceIds = [...deltas]
        .filter(([, delta]) => delta !== 0)
        .map(([sourceId]) => sourceId);
      const lockedSources = await this.lockSources(tx, changedSourceIds);
      await this.applyBalanceDeltas(tx, lockedSources, deltas);

      const [transferUpdated] = await tx
        .update(transfers)
        .set({ ...changes, updatedAt: new Date() })
        .where(eq(transfers.id, id))
        .returning();

      return transferUpdated;
    });
  }

  private assertDifferentSources(fromSourceId: string, toSourceId: string): void {
    if (fromSourceId === toSourceId) {
      throw new BadRequestException('Source asal dan tujuan harus berbeda');
    }
  }

  private addDelta(deltas: Map<string, number>, sourceId: string, delta: number): void {
    deltas.set(sourceId, (deltas.get(sourceId) ?? 0) + delta);
  }

  private async lockSources(
    tx: RepositoryTransaction,
    sourceIds: string[],
    allowArchived = false,
  ): Promise<Map<string, Source>> {
    const lockedSources = new Map<string, Source>();

    // Lock in a stable order so concurrent transfers cannot deadlock each other.
    for (const sourceId of [...new Set(sourceIds)].sort()) {
      const [source] = await tx
        .select()
        .from(sources)
        .where(eq(sources.id, sourceId))
        .for('update');
      if (!source) throw new NotFoundException(`Source ${sourceId} not found`);
      if (!allowArchived && source.archivedAt) {
        throw new BadRequestException(`Source ${sourceId} is archived`);
      }
      lockedSources.set(sourceId, source);
    }

    return lockedSources;
  }

  private async applyBalanceDeltas(
    tx: RepositoryTransaction,
    lockedSources: Map<string, Source>,
    deltas: Map<string, number>,
  ): Promise<void> {
    for (const [sourceId, delta] of deltas) {
      if (delta === 0) continue;

      const source = lockedSources.get(sourceId);
      if (!source) continue;

      const balance = source.balance + delta;
      const availableBalance = source.availableBalance + delta;
      if (balance < 0 || availableBalance < 0) {
        throw new BadRequestException(`Insufficient balance in source ${sourceId}`);
      }

      // Atomic SQL arithmetic applies the computed change to the locked row.
      await tx
        .update(sources)
        .set({
          balance: sql`${sources.balance} + ${delta}`,
          availableBalance: sql`${sources.availableBalance} + ${delta}`,
          updatedAt: new Date(),
        })
        .where(eq(sources.id, sourceId));
    }
  }

  async findAll(query: ListTransfersQuery): Promise<[number, Transfer[]]> {
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 10));
    const conditions: SQL[] = [];

    if (query.from) conditions.push(gte(transfers.date, query.from));
    if (query.to) conditions.push(lte(transfers.date, query.to));
    if (query.sourceId) {
      conditions.push(or(eq(transfers.fromSourceId, query.sourceId), eq(transfers.toSourceId, query.sourceId))!);
    }

    const where = conditions.length ? and(...conditions) : undefined;

    const [total, result] = await Promise.all([
      this.db
        .select({ count: count().mapWith(Number) })
        .from(transfers)
        .where(where),
      this.db
        .select()
        .from(transfers)
        .where(where)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
    ]);

    return [total[0].count, result];
  }

  async findOne(id: string): Promise<Transfer | undefined> {
    const [transfer] = await this.db.select().from(transfers).where(eq(transfers.id, id));
    return transfer;
  }

  async remove(id: string): Promise<{ id: string } | undefined> {
    return this.withTransaction(async (tx) => {
      const [transfer] = await tx
        .select()
        .from(transfers)
        .where(eq(transfers.id, id))
        .for('update');
      if (!transfer) return undefined;

      const deltas = new Map<string, number>([
        [transfer.fromSourceId, transfer.amount],
        [transfer.toSourceId, -transfer.amount],
      ]);
      const lockedSources = await this.lockSources(tx, [...deltas.keys()], true);
      await this.applyBalanceDeltas(tx, lockedSources, deltas);

      const [result] = await tx.delete(transfers).where(eq(transfers.id, id)).returning({
        id: transfers.id,
      });
      return result;
    });
  }
}
