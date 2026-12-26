# Konfigurasi, build, dan deployment

## Environment variable

API membaca konfigurasi dari environment proses; `ConfigModule.forRoot` membuat ConfigService tersedia global. File `.env` di-ignore git; `.env.example` boleh di-commit. Jangan memasukkan secret ke variable frontend `VITE_*`, karena nilainya akan menjadi bagian dari bundle publik.

| Variable                                                              | Aplikasi        | Default / keterangan                               |
| --------------------------------------------------------------------- | --------------- | -------------------------------------------------- |
| `PORT`                                                                | API             | `3000`                                             |
| `CORS_ORIGIN`                                                         | API             | `http://localhost:5173`; satu origin frontend.     |
| `DATABASE_URL`                                                        | API/Drizzle Kit | Wajib; koneksi PostgreSQL.                         |
| `API_URL`                                                             | Web dev server  | `http://localhost:3000`; target proxy `/api` Vite. |
| `VITE_API_URL`                                                        | Web saat build  | `/api`; base URL axios.                            |
| `FILE_STORAGE_DRIVER`                                                 | API             | `local` secara default; `s3` untuk disk cloud.     |
| `FILE_STORAGE_LOCAL_DIR`                                              | API             | `var/uploads` untuk disk lokal.                    |
| `FILE_STORAGE_S3_BUCKET`                                              | API             | Wajib bila driver `s3`.                            |
| `FILE_STORAGE_S3_REGION`                                              | API             | `us-east-1`.                                       |
| `FILE_STORAGE_S3_ENDPOINT`                                            | API             | Opsional; endpoint S3 kompatibel.                  |
| `FILE_STORAGE_S3_FORCE_PATH_STYLE`                                    | API             | `false`.                                           |
| `FILE_STORAGE_S3_ACCESS_KEY_ID` / `FILE_STORAGE_S3_SECRET_ACCESS_KEY` | API             | Wajib bila driver `s3`.                            |
| `FILE_STORAGE_S3_PREFIX`                                              | API             | Prefix key opsional.                               |
| `MAIL_TRANSPORT`                                                      | API             | `file` atau `smtp`; default `file`.                |
| `MAIL_FILE_DIRECTORY`                                                 | API             | `var/mail`.                                        |
| `MAIL_SMTP_URL`                                                       | API             | URL SMTP opsional; mengesampingkan host/port.      |
| `MAIL_SMTP_HOST` / `MAIL_SMTP_PORT`                                   | API             | `localhost` / `1025`.                              |
| `MAIL_SMTP_SECURE`                                                    | API             | `false`.                                           |
| `MAIL_SMTP_USER` / `MAIL_SMTP_PASSWORD`                               | API             | Opsional; keduanya perlu diisi untuk auth.         |
| `MAIL_FROM`                                                           | API             | `Nobu Call <no-reply@localhost>`.                  |
| `GREETING_EMAIL_TO`                                                   | API             | Opsional; mengaktifkan email pada greeting.        |

`apps/web/.env.example` hanya mendokumentasikan konfigurasi web yang tersedia. Untuk API, nilai default authoritative berada di source (`main.ts`, module storage/mailer, dan Vite config); belum ada `.env.example` API di repository.

## Build

```bash
npm run typecheck
npm run build
```

Hasil Vite berada di `apps/web/dist`; hasil NestJS di `apps/api/dist`. Nx membangun dependency internal lebih dahulu. Shared-types/utils dikompilasi ke `dist`; UI dikonsumsi dari source.

## Menjalankan build

- Host file statis `apps/web/dist` pada static host/web server. Set `VITE_API_URL` saat build bila API ada pada origin berbeda.
- Deploy API dengan Node.js 22+, environment production, PostgreSQL, dan storage/mail yang telah dikonfigurasi. Jalankan dari direktori `apps/api` agar default direktori data `var/*` menunjuk ke lokasi aplikasi yang diharapkan.
- Terapkan migrasi database lewat `npm run db:migrate:prod -w @repo/api` setelah build dan sebelum melayani traffic versi schema baru.
- Atur `CORS_ORIGIN` ke origin web production. Jika menggunakan origin/API berbeda, konfigurasi `VITE_API_URL` saat proses build.

Persistensikan direktori lokal upload dan email bila memakai filesystem. Proses build dan deployment aktual bergantung pada platform; repo belum mendefinisikan Dockerfile atau pipeline deployment.

## Deploy API ke Vercel

Paket Nest 12 hanya berbentuk ESM, sedangkan beberapa paket ekosistem Nest (misalnya `@nestjs/throttler`) masih CommonJS dan memuatnya lewat `require()`. Runtime Node di Vercel menolak itu (`ERR_REQUIRE_ESM`), sehingga API tidak bisa dideploy dengan builder NestJS bawaan Vercel.

Karena itu API dibundel menjadi satu file ESM dan ditulis dalam format Build Output API (`apps/api/.vercel/output`):

- `src/app.factory.ts` membuat aplikasi Nest tanpa `listen()`; dipakai `main.ts` (server biasa) dan `vercel.ts` (handler Vercel).
- `scripts/build-vercel.mjs` menjalankan esbuild atas hasil `nest build`, menyalin template email, lalu menulis `.vc-config.json` dan `config.json`.
- `apps/api/vercel.json` mengatur build command; project Vercel memakai Root Directory `apps/api`, opsi "include source files outside of the Root Directory", dan framework preset **Other**.

Uji lokal tanpa `require()` ESM: `node --no-experimental-require-module` pada bundel di `.vercel/output/functions/api-handler.func/index.mjs`. Migrasi tetap dijalankan dari laptop: `npm run db:migrate:prod -w @repo/api`.
