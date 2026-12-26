import { Module } from '@nestjs/common';
import { RecurringOccurrencesService } from './recurring-occurrences.service';
import { RecurringOccurrencesController } from './recurring-occurrences.controller';
import { RecurringRepository } from '../recurring.repository';
import { RecurringRulesService } from '../recurring-rules/recurring-rules.service';

@Module({
  controllers: [RecurringOccurrencesController],
  providers: [RecurringOccurrencesService, RecurringRulesService, RecurringRepository],
})
export class RecurringOccurrencesModule {}
