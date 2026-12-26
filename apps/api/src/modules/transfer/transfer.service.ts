import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateTransferBody,
  ListTransfersQuery,
  PageMeta,
  Transfer,
  UpdateTransferBody,
} from '@repo/shared-types';
import { TransferRepository } from './transfer.repository.js';
import type { Transfer as DbTransfer } from '../../infra/db/schema/index.js';

@Injectable()
export class TransferService {
  constructor(private readonly repo: TransferRepository) {}

  async create(createTransferDto: CreateTransferBody): Promise<Transfer> {
    const transferCreated = await this.repo.create(createTransferDto);

    return this.toTransfer(transferCreated);
  }

  async findAll(query: ListTransfersQuery): Promise<{ data: Transfer[]; meta: PageMeta }> {
    const [total, transfers] = await this.repo.findAll(query);

    return {
      data: transfers.map((transfer) => this.toTransfer(transfer)),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
      },
    };
  }

  async findOne(id: string): Promise<Transfer> {
    const transfer = await this.repo.findOne(id);
    if (!transfer) throw new NotFoundException(`Transfer ${id} not found`);
    return this.toTransfer(transfer);
  }

  async update(id: string, updateTransferDto: UpdateTransferBody): Promise<Transfer> {
    const transferUpdated = await this.repo.update(id, updateTransferDto);
    if (!transferUpdated) throw new NotFoundException(`Transfer ${id} not found`);

    return this.toTransfer(transferUpdated);
  }

  async remove(id: string) {
    const removed = await this.repo.remove(id);
    if (!removed) throw new NotFoundException(`Transfer ${id} not found`);

    return removed.id;
  }

  private toTransfer(transfer: DbTransfer): Transfer {
    return Transfer.parse({
      ...transfer,
      createdAt: transfer.createdAt.toISOString(),
      updatedAt: transfer.updatedAt.toISOString(),
    });
  }
}
