import { Injectable } from '@nestjs/common';
import type { Greeting, GreetingQuery } from '@repo/shared-types';
import { MailersService } from '../../infra/mailers/mailers.service.js';

@Injectable()
export class GreetingService {
  constructor(private readonly mailers: MailersService) {}

  async getGreeting({ name }: GreetingQuery): Promise<Greeting> {
    const who = name?.trim() || 'World';

    if (process.env.GREETING_EMAIL_TO) {
      await this.mailers.sendEmail({
        to: process.env.GREETING_EMAIL_TO,
        subject: 'Greeting API dipanggil',
        template: 'greeting',
        context: { name: who },
      });
    }

    return {
      message: `Hello, ${who}! 👋`,
      timestamp: new Date().toISOString(),
    };
  }
}
