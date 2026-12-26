# Nobu Call

Nobu Call adalah monorepo fullstack berbasis **Nx dan npm workspaces**. Aplikasi web memakai React, Vite, TanStack Router, Tailwind CSS, dan komponen UI internal. API memakai NestJS dengan PostgreSQL/Drizzle, validasi Zod, mailer, dan penyimpanan file lokal atau S3.

## Mulai cepat

Persyaratan: Node.js 22 atau lebih baru (lihat `.nvmrc`) dan PostgreSQL yang dapat diakses API.

```bash
npm ci
npm run dev
```

Server web tersedia di `http://localhost:5173`; API di `http://localhost:3000/api`. API memerlukan `DATABASE_URL`. Untuk contoh email, mailer menggunakan transport file secara default dan menulis pesan ke `apps/api/var/mail`.

Perintah umum dijalankan dari root repository:

```bash
npm run dev:web
npm run dev:api
npm run build
npm run typecheck
npm run graph
```

## Dokumentasi developer

Panduan disimpan per topik di [`docs/codebase`](docs/codebase/README.md):

- [Setup, struktur monorepo, dan perintah](docs/codebase/01-setup-and-monorepo.md)
- [Frontend dan alur API client](docs/codebase/02-frontend.md)
- [Backend dan endpoint HTTP](docs/codebase/03-backend.md)
- [Shared types, schema, dan validasi](docs/codebase/04-shared-types-and-validation.md)
- [Database dan migrasi](docs/codebase/05-database.md)
- [Penyimpanan file](docs/codebase/06-file-storage.md)
- [Email dan template](docs/codebase/07-email.md)
- [UI package dan styling](docs/codebase/08-ui-and-styling.md)
- [Environment, build, dan deployment](docs/codebase/09-configuration-and-deployment.md)
- [Konvensi kontribusi dan troubleshooting](docs/codebase/10-contributing-and-troubleshooting.md)

## Kondisi implementasi

Route aktif saat ini adalah halaman `/` dengan contoh greeting dan upload file. Schema tabel `users` tersedia sebagai fondasi database; alur autentikasi/pengelolaan user belum menjadi fitur API. Gunakan [panduan codebase](docs/codebase/README.md) sebagai dokumentasi terperinci yang mengikuti implementasi saat ini.
