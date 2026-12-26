# Developer manual

Panduan ini menjelaskan susunan dan alur kerja codebase Nobu Call berdasarkan implementasi yang ada. Mulai dari [setup dan struktur monorepo](01-setup-and-monorepo.md), lalu buka topik yang diperlukan.

## Isi panduan

1. [Setup dan monorepo](01-setup-and-monorepo.md): persyaratan, workspace, dependency, Nx, dan alur lokal.
2. [Frontend](02-frontend.md): routing, struktur source, pemanggilan API, dan fitur upload.
3. [Backend](03-backend.md): bootstrap NestJS, module, validasi, endpoint, dan rate limit.
4. [Shared types dan validasi](04-shared-types-and-validation.md): package bersama, Zod, serta build dan watch.
5. [Database](05-database.md): Drizzle, PostgreSQL, schema, pembuatan dan eksekusi migrasi.
6. [Penyimpanan file](06-file-storage.md): disk lokal/S3, batas upload, preview, dan delete.
7. [Email](07-email.md): transport file/SMTP, konfigurasi, dan template.
8. [UI dan styling](08-ui-and-styling.md): package komponen, shadcn, Tailwind, dan theme.
9. [Konfigurasi dan deployment](09-configuration-and-deployment.md): environment variable, build, dan menjalankan hasil build.
10. [Kontribusi dan troubleshooting](10-contributing-and-troubleshooting.md): konvensi repo dan solusi masalah umum.

README root memberikan gambaran dan mulai cepat. Bila ada perbedaan, periksa kode dan konfigurasi aktual; dokumentasi harus diperbarui bersama perubahan implementasi.
