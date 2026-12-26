import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSourceBody, ListSourcesQuery, Source, UpdateSourceBody } from '@repo/shared-types';
import type { Source as DbSource } from '../../infra/db/schema/index.js';
import { SourceRepository } from './source.repository.js';

@Injectable()
export class SourceService {
  constructor(private readonly repo: SourceRepository) {}

  async create(createSourceDto: CreateSourceBody): Promise<Source> {
    const sourceCreated = await this.repo.create({
      ...createSourceDto,
      balance: createSourceDto.initialBalance,
      availableBalance: createSourceDto.initialBalance,
    });

    return this.toSource(sourceCreated);
  }

  async findAll(query: ListSourcesQuery): Promise<Source[]> {
    const sources = await this.repo.findAll(query);

    return sources.map((source) => this.toSource(source));
  }

  async findOne(id: string): Promise<Source> {
    const source = await this.repo.findOne(id);
    if (!source) throw new NotFoundException(`Source ${id} not found`);

    return this.toSource(source);
  }

  async update(id: string, updateSourceDto: UpdateSourceBody): Promise<Source> {
    const { archived, ...sourceChanges } = updateSourceDto;
    const changes = {
      ...sourceChanges,
      ...(archived === undefined ? {} : { archivedAt: archived ? new Date() : null }),
      updatedAt: new Date(),
    };
    const source = await this.repo.update(id, changes);
    if (!source) throw new NotFoundException(`Source ${id} not found`);

    return this.toSource(source as DbSource);
  }

  async remove(id: string): Promise<string> {
    const removed = await this.repo.remove(id);
    if (!removed) throw new NotFoundException(`Source ${id} not found`);

    return removed.id;
  }

  private toSource(source: DbSource): Source {
    return Source.parse({
      ...source,
      createdAt: source.createdAt.toISOString(),
      updatedAt: source.updatedAt.toISOString(),
      archivedAt: source.archivedAt?.toISOString() ?? null,
    });
  }
}
