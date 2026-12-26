# Penyimpanan file

## Konfigurasi disk

`FileStorageModule` menggunakan `@nestjs/storage` dan memilih disk dari environment:

- `FILE_STORAGE_DRIVER=local` (default): `FILE_STORAGE_LOCAL_DIR` atau `var/uploads` relatif terhadap working directory API.
- `FILE_STORAGE_DRIVER=s3`: menggunakan driver S3 dengan variabel di bawah. Jangan commit secret.

| Variabel                            | Arti                                   | Default       |
| ----------------------------------- | -------------------------------------- | ------------- |
| `FILE_STORAGE_DRIVER`               | Driver `local` atau `s3`               | `local`       |
| `FILE_STORAGE_LOCAL_DIR`            | Root disk lokal                        | `var/uploads` |
| `FILE_STORAGE_S3_BUCKET`            | Bucket S3; wajib untuk driver S3       | wajib         |
| `FILE_STORAGE_S3_REGION`            | Region bucket                          | `us-east-1`   |
| `FILE_STORAGE_S3_ENDPOINT`          | Endpoint S3 kustom, opsional           | kosong        |
| `FILE_STORAGE_S3_FORCE_PATH_STYLE`  | Set `true` untuk path-style addressing | `false`       |
| `FILE_STORAGE_S3_ACCESS_KEY_ID`     | Access key; wajib untuk driver S3      | wajib         |
| `FILE_STORAGE_S3_SECRET_ACCESS_KEY` | Secret key; wajib untuk driver S3      | wajib         |
| `FILE_STORAGE_S3_PREFIX`            | Prefix key objek                       | kosong        |

## HTTP API

### Upload

`POST /api/file-storage` menerima `multipart/form-data` dengan satu field bernama `file`. Server menerima MIME `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `image/avif`, `image/heic`, atau `application/pdf`, maksimum satu file dan 10 MiB. Key penyimpanan dibuat menggunakan UUID acak dengan ekstensi file.

Response berisi:

```json
{
  "id": "uuid",
  "originalName": "dokumen.pdf",
  "contentType": "application/pdf",
  "size": 12345
}
```

### Preview dan penghapusan

- `GET /api/file-storage/:id/preview` menyajikan file inline.
- `DELETE /api/file-storage/:id` menghapus file dan merespons `204 No Content`.

ID dicek sebagai UUID sebelum key dicari di disk. File ditemukan melalui listing disk dengan prefix ID; metadata upload saat ini tidak disimpan di tabel database.

## Frontend

`apps/web/src/api/file-storage.ts` mengekspor `uploadFile` (dengan callback progress) dan `deleteFile`. Feature `FileUploadField` mengelola daftar UI dan melaporkan metadata yang masih tersimpan melalui satu prop `onChange`. Untuk upload yang berhasil, simpan ID hasil dari server bila fitur berikutnya perlu merujuk file tersebut.

## Operasional

Pastikan direktori lokal persisten dan dapat ditulis oleh proses API. S3/local disk harus memakai kebijakan akses yang sesuai; endpoint preview saat ini tidak menambahkan autentikasi. Siapkan reverse proxy/batas request yang sesuai batas 10 MiB bila request melewati infrastruktur tambahan.
