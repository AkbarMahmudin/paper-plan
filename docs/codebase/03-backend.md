# Backend

## Bootstrap dan susunan module

API adalah aplikasi NestJS di `apps/api`. `src/main.ts` membuat aplikasi, menetapkan prefix global `/api`, mengaktifkan CORS untuk `CORS_ORIGIN` (default `http://localhost:5173`), lalu listen pada `PORT` (default `3000`).

`src/app.module.ts` mengaktifkan konfigurasi global, koneksi PostgreSQL/Drizzle, Better Auth, throttler default 10 request per 60 detik, serta module mailer, greeting, dan file storage.

```text
src/
  common/pipes/       pipe Zod untuk request
  modules/            feature module + controller + service
  infra/db/           koneksi/schema/migrasi DB
  infra/mailers/      mail transport dan template
```

Module feature mengikuti pola NestJS: controller menangani HTTP dan input/output; service menjalankan logika; module mendaftarkan providers/imports. Endpoint baru dibuat di `src/modules/<domain>` dan module didaftarkan di `AppModule` jika belum.

Generator Nest CLI dapat dipanggil dari root dengan workspace atau dari direktori API menggunakan CLI yang sudah terpasang. Contoh dari root:

```bash
npm exec --workspace=@repo/api -- nest g resource customers --no-spec
```

## Endpoint saat ini

Semua path memiliki prefix `/api`.

| Method   | Path                            | Ringkasan                                                                                   |
| -------- | ------------------------------- | ------------------------------------------------------------------------------------------- |
| `GET`    | `/api/greeting?name=Budi`       | Greeting tervalidasi; dapat mengirim email contoh bila penerima dikonfigurasi.              |
| `POST`   | `/api/file-storage`             | Upload multipart dengan field `file`; mengembalikan metadata file.                          |
| `GET`    | `/api/file-storage/:id/preview` | Mengirim file sebagai inline preview.                                                       |
| `DELETE` | `/api/file-storage/:id`         | Menghapus file; response `204`.                                                             |
| `ALL`    | `/api/auth/*`                   | Endpoint Better Auth untuk pendaftaran, login, logout, dan sesi menggunakan email/password. |
| `GET`    | `/api/users/me`                 | Mengembalikan user dan sesi dari cookie autentikasi; perlu login.                           |

Greeting menggunakan `greetingQuerySchema` dari shared-types melalui `ZodValidationPipe`. Bentuk hasil sukses adalah `{ success: true, data: <hasil> }`. Error NestJS dapat menyertakan `message` string atau array; tipe umumnya didefinisikan sebagai `ApiError` di shared-types.

Better Auth memakai PostgreSQL melalui Drizzle dan tabel `auth_user`, `auth_session`, `auth_account`, serta `auth_verification`. Route NestJS dilindungi guard Better Auth secara default; greeting diberi akses anonim. Cookie dikirim lintas origin dengan `credentials: true`, sehingga frontend harus mengaktifkan credentials pada request auth. Atur `BETTER_AUTH_URL` ke origin API NestJS (misalnya `http://localhost:3001`), `BETTER_AUTH_SECRET` ke secret acak minimal 32 karakter, dan `CORS_ORIGIN` ke origin web. Google OAuth memakai `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`; AuthModule Better Auth menangani callback di backend pada `${BETTER_AUTH_URL}/api/auth/callback/google`, lalu mengarahkan pengguna ke callback URL SPA yang dikirim client. Daftarkan URL backend tersebut pada Google OAuth Client. Migrasi awal berada di `apps/api/migrations/` dan diterapkan dengan `npm run db:migrate -w @repo/api`.

## Menambah endpoint

1. Tambahkan schema/tipenya pada shared-types bila kontrak dipakai FE dan API.
2. Tambahkan controller, service, dan module pada folder feature.
3. Daftarkan module di `AppModule` bila merupakan module root baru.
4. Gunakan DTO/pipe validasi untuk input; jangan mempercayai payload browser.
5. Tambahkan fungsi request di `apps/web/src/api` bila digunakan frontend.

Nest CLI memakai `tsconfig.build.json` dan menyalin template mail dari `src/infra/mailers/templates` (lihat `nest-cli.json`). Script:

```bash
npm run dev:api
npx nx build @repo/api
npx nx run @repo/api:typecheck
```

## Catatan cakupan

Tabel `users` saat ini hanya schema fondasi database. Belum ada controller atau flow autentikasi/user yang terdaftar. Modul throttler dikonfigurasi secara global di module; verifikasi penjagaan throttling endpoint sesuai versi NestJS yang terpasang sebelum mengandalkan konfigurasi ini sebagai kebijakan API produksi.
