import { Module } from '@nestjs/common';

import { GreetingController } from './greeting.controller';
import { GreetingService } from './greeting.service';
import { MailersModule } from '../../infra/mailers/mailers.module';

@Module({
  imports: [MailersModule],
  controllers: [GreetingController],
  providers: [GreetingService],
})
export class GreetingModule {}
