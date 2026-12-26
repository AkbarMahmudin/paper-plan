import { Injectable } from '@nestjs/common';
import { Mailer } from '@nestjs/mail';

export interface SendEmailInput {
  to: string;
  subject: string;
  template: string;
  context?: Record<string, unknown>;
}

@Injectable()
export class MailersService {
  constructor(private readonly mailer: Mailer) {}

  sendEmail({ to, subject, template, context }: SendEmailInput) {
    return this.mailer.send({ to, subject, template, context });
  }
}
