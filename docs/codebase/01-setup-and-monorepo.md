# Setup dan struktur monorepo

## Persyaratan

- Node.js 22 atau lebih baru (`.nvmrc` berisi `22`).
- npm yang disertakan bersama Node.js.
- PostgreSQL yang dapat dijangkau API. `DATABASE_URL` wajib tersedia ketika API melakukan bootstrap.

## Instalasi dan menjalankan

Jalankan perintah dari root repository agar npm memakai satu lockfile dan mengenali semua workspace:

```bash
npm ci
npm run dev
```

`npm run dev` menjalankan target development untuk `@repo/web` dan `@repo/api` melalui Nx. Perintah terkait:

| Perintah               | Fungsi                                                          |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev:web`      | Jalankan Vite untuk web.                                        |
| `npm run dev:api`      | Jalankan NestJS dalam mode watch.                               |
| `npm run build`        | Build target build seluruh project dengan urutan dependency Nx. |
| `npm run typecheck`    | Typecheck project Nx.                                           |
| `npm run graph`        | Buka dependency graph Nx.                                       |
| `npx nx show projects` | Tampilkan project yang ditemukan Nx.                            |

Web berjalan di port `5173`. API default berjalan pada port `3000` dengan prefix `/api`.

## Workspaces

| Direktori               | Nama package         | Tanggung jawab                                                         |
| ----------------------- | -------------------- | ---------------------------------------------------------------------- |
| `apps/web`              | `@repo/web`          | React/Vite, route, API client, dan fitur frontend.                     |
| `apps/api`              | `@repo/api`          | NestJS, endpoint, PostgreSQL/Drizzle, email, dan file storage.         |
| `packages/shared-types` | `@repo/shared-types` | Schema Zod dan kontrak request/response FE/BE. Dibuild ke `dist`.      |
| `packages/ui`           | `@repo/ui`           | Komponen React dan theme; dipakai sebagai source tanpa build terpisah. |
| `packages/utils`        | `@repo/utils`        | Utilitas tanggal dan mata uang; dibuild ke `dist`.                     |

Hubungan utama: web menggunakan UI, shared-types, dan utils; API menggunakan shared-types dan utils. Hindari impor langsung dari satu app ke app lain.

## Dependency

Tambah/hapus package dari root, menyebut workspace berdasarkan nama package:

```bash
npm install zod -E -w @repo/web
npm install -D vitest -E -w @repo/api
npm uninstall axios -w @repo/web
```

Gunakan `-E` jika dependency baru harus dipin persis. Dependency yang diperlukan source `packages/ui` sebaiknya diletakkan di workspace `@repo/ui`. Commit `package-lock.json` setelah perubahan dependency; CI atau setup bersih menggunakan `npm ci`.

## Cara kerja Nx

Target Nx ditemukan dari script workspace di `package.json`. Build dan typecheck mengikuti dependency project (`dependsOn: ["^build"]`) sehingga package bersama dibuild lebih dahulu. Build/typecheck di-cache di `.nx`; bersihkan cache dengan:

```bash
npx nx reset
```

Contoh perintah langsung:

```bash
npx nx build @repo/shared-types
npx nx run @repo/web:typecheck
npx nx run-many -t build typecheck
npx nx graph
```

## Menambah workspace

Buat direktori `apps/<nama>` atau `packages/<nama>` dengan `package.json` yang memiliki nama unik dan script target yang diperlukan. Tambahkan dependency workspace internal lewat npm dari root (`npm install @repo/nama -w @repo/pemakai`) agar symlink dibuat. Nx akan membaca project dan target dari workspace/script.
