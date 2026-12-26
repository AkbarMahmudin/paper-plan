import { Module } from '@nestjs/common';
import { RecurringRulesService } from './recurring-rules.service.js';
import { RecurringRulesController } from './recurring-rules.controller.js';
import { RecurringRepository } from '../recurring.repository.js';

@Module({
  controllers: [RecurringRulesController],
  providers: [RecurringRulesService, RecurringRepository],
})
export class RecurringRulesModule {}
