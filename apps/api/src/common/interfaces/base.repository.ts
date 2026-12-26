import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { PageMeta } from '@repo/shared-types';

export interface PaginationMeta {
  page: PageMeta['page'];
  pageSize: PageMeta['pageSize'];
  total: PageMeta['total'];
}

export class BaseRepository {
  constructor(
    @InjectDrizzle()
    protected readonly db: NodePgDatabase,
  ) {}

  protected withTransaction<T>(
    callback: (tx: Parameters<Parameters<NodePgDatabase['transaction']>[0]>[0]) => Promise<T>,
  ): Promise<T> {
    return this.db.transaction(callback);
  }
}
