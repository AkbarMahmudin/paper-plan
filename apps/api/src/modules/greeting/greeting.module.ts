import { Module } from '@nestjs/common';

import { GreetingController } from './greeting.controller.js';
import { GreetingService } from './greeting.service.js';
import { MailersModule } from '../../infra/mailers/mailers.module.js';

@Module({
  imports: [MailersModule],
  controllers: [GreetingController],
  providers: [GreetingService],
})
export class GreetingModule {}
