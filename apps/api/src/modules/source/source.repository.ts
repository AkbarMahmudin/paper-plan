import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { NewSource, Source, sources } from '../../infra/db/schema';
import { and, eq, isNull, SQL } from 'drizzle-orm';
import { ListSourcesQuery } from '@repo/shared-types';

@Injectable()
export class SourceRepository {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
  ) {}

  async create(source: NewSource): Promise<Source> {
    const [sourceCreated] = await this.db.insert(sources).values(source).returning();

    return sourceCreated;
  }

  async findAll(query: ListSourcesQuery): Promise<Source[]> {
    const conditions: SQL[] = [];

    if (!query?.includeArchived) conditions.push(isNull(sources.archivedAt));

    const where = conditions.length ? and(...conditions) : undefined;

    return this.db.select().from(sources).where(where);
  }

  async findOne(id: string): Promise<Source> {
    const [source] = await this.db.select().from(sources).where(eq(sources.id, id));

    return source;
  }

  async update(id: string, source: Partial<Source>): Promise<Partial<Source>> {
    const [sourceUpdated] = await this.db
      .update(sources)
      .set(source)
      .where(eq(sources.id, id))
      .returning();

    return sourceUpdated;
  }

  async remove(id: string): Promise<{ id: string }> {
    const [result] = await this.db.delete(sources).where(eq(sources.id, id)).returning({
      id: sources.id,
    });

    return result;
  }
}
