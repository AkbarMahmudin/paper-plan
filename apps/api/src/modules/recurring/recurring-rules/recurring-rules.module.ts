import { Module } from '@nestjs/common';
import { RecurringRulesService } from './recurring-rules.service';
import { RecurringRulesController } from './recurring-rules.controller';
import { RecurringRepository } from '../recurring.repository';

@Module({
  controllers: [RecurringRulesController],
  providers: [RecurringRulesService, RecurringRepository],
})
export class RecurringRulesModule {}
