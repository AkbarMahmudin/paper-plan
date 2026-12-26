import { Module } from '@nestjs/common';
import { FileMailTransport, FileTemplateEngine, MailModule, SmtpTransport } from '@nestjs/mail';
import { fileURLToPath } from 'node:url';

import { MailersService } from './mailers.service.js';

const mailTransport =
  process.env.MAIL_TRANSPORT === 'smtp'
    ? new SmtpTransport(
        process.env.MAIL_SMTP_URL
          ? { url: process.env.MAIL_SMTP_URL }
          : {
              host: process.env.MAIL_SMTP_HOST ?? 'localhost',
              port: Number(process.env.MAIL_SMTP_PORT ?? 1025),
              secure: process.env.MAIL_SMTP_SECURE === 'true',
              auth:
                process.env.MAIL_SMTP_USER && process.env.MAIL_SMTP_PASSWORD
                  ? { user: process.env.MAIL_SMTP_USER, pass: process.env.MAIL_SMTP_PASSWORD }
                  : undefined,
            },
      )
    : new FileMailTransport({ directory: process.env.MAIL_FILE_DIRECTORY ?? 'var/mail' });

@Module({
  imports: [
    MailModule.forRoot({
      transport: mailTransport,
      templates: new FileTemplateEngine({
        dir: fileURLToPath(new URL('./templates', import.meta.url)),
        layout: 'layout',
        cache: process.env.NODE_ENV === 'production',
      }),
      from: process.env.MAIL_FROM ?? 'Nobu Call <no-reply@localhost>',
      retry: false,
    }),
  ],
  providers: [MailersService],
  exports: [MailersService],
})
export class MailersModule {}
