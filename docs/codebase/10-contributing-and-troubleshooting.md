# Kontribusi dan troubleshooting

## Konvensi repository

1. Jalankan install/package commands dari root dengan npm workspace; pertahankan satu `package-lock.json`.
2. Commit perubahan lockfile bila dependency berubah. Gunakan `npm ci` untuk instalasi bersih/CI.
3. Jangan commit `node_modules`, `dist`, `.nx`, file `.env`, secret, atau data upload/email lokal.
4. `apps/web/src/routeTree.gen.ts` adalah generated file: commit hasil generator, jangan edit langsung.
5. Jangan membuat import langsung antar-app; bagikan kontrak/utilitas melalui `packages/*`.
6. Tambahkan validasi server dan shared contract untuk input API.
7. Perbarui panduan codebase ketika konfigurasi, route, kontrak, atau alur developer berubah.

Sebelum mengirim perubahan, jalankan pemeriksaan yang sesuai:

```bash
npm run typecheck
npm run build
```

## Troubleshooting

| Gejala                                                                   | Pemeriksaan / solusi                                                                                                                      |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| API gagal bootstrap karena koneksi database                              | Pastikan `DATABASE_URL` tersedia, host/port database dapat dijangkau, dan database sudah dibuat.                                          |
| `Cannot find module '@repo/shared-types'` atau kontrak baru tidak muncul | Jalankan `npx nx build @repo/shared-types`; pastikan `dist` diperbarui. Nx typecheck/build juga mengurutkan dependency build.             |
| Perubahan shared package tidak terlihat dalam watch                      | Jalankan `npx nx dev @repo/shared-types` di terminal tersendiri. `npm run dev` tidak memulai watcher package ini.                         |
| Route baru tidak terdeteksi                                              | Periksa nama file dan `createFileRoute`; jalankan `npm run dev:web` atau build untuk memicu generator. Jangan mengedit route tree manual. |
| Request frontend gagal di development                                    | Pastikan API berjalan dan target Vite proxy (`API_URL`, default port 3000) benar. Periksa console dan response API.                       |
| CORS di deployment                                                       | Set `CORS_ORIGIN` ke origin web yang benar.                                                                                               |
| TypeScript compiler error saat build API                                 | API memakai TypeScript 6.0.3 bersama Nest CLI; cek versi workspace API sebelum menaikkan compiler.                                        |
| Port 3000 atau 5173 sudah dipakai                                        | Ubah `PORT` untuk API; untuk Vite ubah konfigurasi server `vite.config.ts`. Sesuaikan `API_URL` jika port API berubah.                    |
| Upload gagal karena tipe/ukuran                                          | Periksa MIME allowlist dan batas 10 MiB di controller API serta file yang dipilih; frontend dan server sama-sama menerapkan batas.        |
| File/email hilang setelah restart                                        | Default storage/file mail berada di filesystem; pastikan folder dikonfigurasi dan dipersistensikan.                                       |
| Nx memberi hasil cache tidak sesuai                                      | Jalankan `npx nx reset`, lalu ulangi target.                                                                                              |
| Migrasi gagal                                                            | Periksa `DATABASE_URL`, status database, dan SQL/migration journal;                                                                       |

## Referensi upstream

- [Nx](https://nx.dev)
- [TanStack Router](https://tanstack.com/router)
- [NestJS](https://docs.nestjs.com)
- [Drizzle ORM](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
