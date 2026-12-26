import { Module } from '@nestjs/common';
import { RecurringOccurrencesService } from './recurring-occurrences.service.js';
import { RecurringOccurrencesController } from './recurring-occurrences.controller.js';
import { RecurringRepository } from '../recurring.repository.js';
import { RecurringRulesService } from '../recurring-rules/recurring-rules.service.js';

@Module({
  controllers: [RecurringOccurrencesController],
  providers: [RecurringOccurrencesService, RecurringRulesService, RecurringRepository],
})
export class RecurringOccurrencesModule {}
