# Frontend

## Teknologi dan entry point

Web menggunakan React 19, Vite, TypeScript, dan TanStack Router. Entry point React berada di `apps/web/src/main.tsx`; root layout/nav di `src/routes/__root.tsx`; route halaman utama di `src/routes/index.tsx`. Plugin TanStack Router di `vite.config.ts` membangkitkan `src/routeTree.gen.ts` dari route file. File generated ini dikomit, tetapi jangan diedit manual.

Susunan source:

```text
apps/web/src/
  api/       fungsi request per domain
  features/  fitur UI dengan state dan interaksi mandiri
  lib/       infrastruktur bersama, misalnya instance axios
  routes/    route file TanStack Router
```

Alias `@/` mengarah ke `apps/web/src` di Vite dan TypeScript.

## Menambah halaman

Buat route file di `src/routes`, dan ekspor `Route` dari `createFileRoute`:

```tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  component: AboutPage,
});

function AboutPage() {
  return <h1>About</h1>;
}
```

Plugin router menghasilkan ulang `routeTree.gen.ts` ketika dev/build. Untuk parameter dinamis, gunakan sintaks nama file TanStack Router, contohnya `routes/users.$id.tsx`. Layout bersama ditempatkan pada root route atau route layout yang sesuai.

## API client

`src/lib/api.ts` membuat satu instance axios dengan `baseURL` dari `VITE_API_URL` (default `/api`) dan timeout 10 detik. Fungsi domain diletakkan di `src/api`: `greeting.ts` menangani greeting, `file-storage.ts` menangani upload dan delete. Komponen/route memanggil fungsi tersebut, bukan membuat request endpoint sendiri. Gunakan `getErrorMessage` dari lib untuk menormalkan error axios/API.

Saat menambah endpoint frontend:

1. Tambah fungsi bertipe di modul `src/api/<domain>.ts`.
2. Pakai tipe/schema dari `@repo/shared-types` bila tersedia.
3. Tangani loading/error dan validasi input pada feature atau route pemakai.
4. Untuk upload, teruskan callback progres ke kontrol UI.

Vite mem-proxy `/api` ke `API_URL` (default `http://localhost:3000`) saat development. Di production, set `VITE_API_URL` pada saat bundle dibuat bila API tidak berada di origin yang sama.

## Feature upload

`src/features/file-upload-field.tsx` merangkum state daftar file, progres, validasi kontrol, preview, pesan error, serta panggilan API upload/delete. Prop `onChange` memberikan array metadata `UploadedFile` yang masih tersimpan di server ke pemakai. Endpoint dan batas server dijelaskan di [panduan file storage](06-file-storage.md).

## Scripts

Jalankan dari root:

```bash
npm run dev:web
npx nx build @repo/web
npx nx run @repo/web:typecheck
```
