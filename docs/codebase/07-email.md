# Email dan template

## Modul mailer

`apps/api/src/infra/mailers` mendaftarkan `@nestjs/mail`, transport, template engine, dan `MailersService`. `GreetingService` mengirim email contoh hanya jika `GREETING_EMAIL_TO` diisi. Template `greeting.html` menggunakan layout `layout.html`; Nest CLI menyalin aset template saat build.

Secara default, `MAIL_TRANSPORT=file`: pesan ditulis ke direktori `MAIL_FILE_DIRECTORY` (default `var/mail`, relatif terhadap working directory API). Ini berguna untuk development tanpa server SMTP.

## SMTP

Atur `MAIL_TRANSPORT=smtp`. Koneksi dapat memakai `MAIL_SMTP_URL` atau kombinasi host/port/secure. Kredensial username/password hanya digunakan bila keduanya terisi. URL SMTP mengesampingkan pengaturan host terpisah.

| Variabel                                | Arti                             | Default                          |
| --------------------------------------- | -------------------------------- | -------------------------------- |
| `MAIL_TRANSPORT`                        | `file` atau `smtp`               | `file`                           |
| `MAIL_FILE_DIRECTORY`                   | Folder email pada transport file | `var/mail`                       |
| `MAIL_SMTP_URL`                         | URL koneksi SMTP/SMTPS           | kosong                           |
| `MAIL_SMTP_HOST`                        | Host SMTP                        | `localhost`                      |
| `MAIL_SMTP_PORT`                        | Port SMTP                        | `1025`                           |
| `MAIL_SMTP_SECURE`                      | TLS implisit (`true`/`false`)    | `false`                          |
| `MAIL_SMTP_USER` / `MAIL_SMTP_PASSWORD` | Kredensial SMTP                  | kosong                           |
| `MAIL_FROM`                             | Pengirim default                 | `Nobu Call <no-reply@localhost>` |
| `GREETING_EMAIL_TO`                     | Penerima email contoh greeting   | kosong                           |

## Menambah email

Tambahkan template HTML ke `src/infra/mailers/templates`, lalu panggil `MailersService.sendEmail` dari service domain dengan recipient, subject, nama template, dan context. Jaga agar data template berasal dari sumber tepercaya dan jangan memasukkan secret ke context/log.
