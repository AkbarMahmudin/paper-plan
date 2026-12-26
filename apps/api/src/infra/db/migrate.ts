import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL belum di-set');

  // From dist/src/infra/db/migrate.js, this resolves to apps/api/migrations regardless of cwd.
  const migrationsFolder = path.resolve(import.meta.dirname, '../../../../migrations');

  const pool = new Pool({ connectionString: url, max: 1 });
  try {
    await migrate(drizzle({ client: pool }), { migrationsFolder });
    console.log(`Migrasi selesai (${migrationsFolder})`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
