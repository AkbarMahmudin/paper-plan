# Shared types dan validasi

## Package shared-types

`packages/shared-types` menyimpan kontrak yang dipakai web dan API. Source berada di `src`, entry point diekspor dari `src/index.ts`, dan hasil build berupa ESM/deklarasi TypeScript di `dist`. Package ini berisi schema Zod greeting serta tipe `ApiResponse`, `ApiPagination`, dan `ApiError`.

File internal package memakai ekstensi `.js` pada import/export relatif karena package dibangun dengan `NodeNext`, misalnya:

```ts
export * from './greeting.js';
```

Gunakan `import type` untuk type-only import. Import schema Zod sebagai value biasa karena runtime validator diperlukan.

## Menambah kontrak

Contoh schema greeting yang sudah dipakai:

```ts
import { z } from 'zod';

export const greetingQuerySchema = z.object({
  name: z.string().trim().min(1, 'Nama tidak boleh kosong').max(50).optional(),
});

export type GreetingQuery = z.infer<typeof greetingQuerySchema>;
```

Untuk kontrak baru, buat file di `packages/shared-types/src`, ekspor dari `src/index.ts`, dan gunakan schema serta tipe yang sama di kedua aplikasi. Build ulang package agar consumers membaca artefak `dist` terbaru:

```bash
npx nx build @repo/shared-types
```

Untuk perubahan aktif berulang, jalankan watcher pada terminal terpisah:

```bash
npx nx dev @repo/shared-types
```

Target `build`/`typecheck` Nx memiliki dependency build package (`^build`) dan biasanya menangani urutan tersebut. Root `npm run dev` menjalankan web dan API, bukan watcher shared-types terus-menerus.

## Validasi API

`apps/api/src/common/pipes/zod-validation.pipe.ts` menyediakan `ZodValidationPipe<T>`. Pasang pada parameter query/body dengan schema yang sesuai:

```ts
@Get()
getGreeting(@Query(new ZodValidationPipe(greetingQuerySchema)) query: GreetingQuery) {
  return this.service.getGreeting(query);
}
```

Pipe mengubah kegagalan parse menjadi `BadRequestException` dengan detail issues. Validasi server tetap diperlukan meski frontend juga melakukan validasi.

## Validasi frontend

Di frontend, gunakan `safeParse` untuk input user agar UI dapat menampilkan pesan sebelum request. Parse response dengan schema bila bentuk response harus dipastikan pada runtime. Greeting API saat ini mengembalikan envelope `ApiResponse<Greeting>` dan web memvalidasi data `data` dengan `greetingSchema`.
