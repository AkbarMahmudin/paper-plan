# Database dan migrasi

## Koneksi

API memakai PostgreSQL melalui `pg`, `drizzle-orm/node-postgres`, dan integrasi `@nestjs/drizzle`. `DATABASE_URL` wajib diisi; konfigurasi sekarang membacanya langsung di `apps/api/src/app.module.ts`. Berikan URL koneksi melalui environment API. Jangan commit kredensial.

Schema Drizzle berada di `apps/api/src/infra/db/schema/` dan dikumpulkan melalui `schema/index.ts`. Better Auth menggunakan `auth_user`, `auth_session`, `auth_account`, dan `auth_verification`; sesi dan akun merujuk ke `auth_user`. Tabel `users` lama dihapus melalui migration terpisah, tanpa mengubah migration yang sudah diterapkan.

Konfigurasi Drizzle Kit di `apps/api/drizzle.config.ts` menunjuk ke PostgreSQL, schema TypeScript, output `apps/api/migrations`, dan `DATABASE_URL`.

## Alur perubahan schema

1. Edit atau tambah deklarasi tabel/schema di `src/infra/db/schema/`.
2. Pastikan schema baru diekspor dari `schema/index.ts`.
3. Dari root, buat migrasi:

   ```bash
   npm run db:generate -w @repo/api
   ```

4. Review SQL dan metadata yang dihasilkan di `apps/api/migrations/`; commit bersama perubahan schema.
5. Terapkan migrasi lokal:

   ```bash
   npm run db:migrate -w @repo/api
   ```

`npm run db:studio -w @repo/api` membuka Drizzle Studio untuk inspeksi. Migrasi produksi memakai `npm run db:migrate:prod -w @repo/api` setelah artefak API dibuild dan `DATABASE_URL` tersedia. Script tersebut menggunakan `--env-file-if-exists=.env` dari konteks package API.

Jangan mengubah migrasi yang sudah diterapkan ke environment bersama. Buat migrasi baru untuk koreksi schema.
