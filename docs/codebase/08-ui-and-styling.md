# UI package dan styling

## Komponen UI internal

`packages/ui` memuat komponen React, utilitas class, hook, dan global theme. Package ini diekspor langsung dari source melalui `package.json`; tidak ada proses build terpisah. Vite memproses source package saat web berjalan.

Komponen yang dipakai lintas aplikasi diekspor dari `packages/ui/src/index.ts` dan diimpor melalui `@repo/ui`:

```tsx
import { Button, Card } from '@repo/ui';
```

Implementasi komponen ada di `packages/ui/src/components`. Theme CSS variable dan konfigurasi Tailwind berada di `packages/ui/src/styles/globals.css`; web mengimpornya dari `src/index.css`.

## Menambah komponen shadcn

Script root menjalankan shadcn CLI pada workspace UI:

```bash
npm run ui:add -- dialog
```

Setelah generator berjalan, tinjau implementasi dan dependency baru di `packages/ui/package.json`, lalu ekspor komponen dari `src/index.ts` bila impor publik `@repo/ui` diinginkan. Pastikan peer dependency React tetap cocok. Generator tidak menggantikan review perubahan.

Konfigurasi shadcn ada di `packages/ui/components.json`. Tailwind CSS v4 memindai source UI melalui theme CSS package dan source web melalui `@source '../src'` di `apps/web/src/index.css`. Untuk app baru yang memakai theme, impor `@repo/ui/globals.css` dan deklarasikan source app tersebut.

## Styling

Gunakan token theme seperti `bg-background`, `text-muted-foreground`, dan `border`, bukan mengulang nilai warna bila token yang sesuai tersedia. `cn` dari package UI menggabungkan class kondisional dan Tailwind merge.

Typecheck package:

```bash
npx nx run @repo/ui:typecheck
```
