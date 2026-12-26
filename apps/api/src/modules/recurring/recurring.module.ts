import { Module } from '@nestjs/common';
import { RecurringRulesModule } from './recurring-rules/recurring-rules.module.js';
import { RecurringOccurrencesModule } from './recurring-occurrences/recurring-occurrences.module.js';

@Module({
  imports: [RecurringRulesModule, RecurringOccurrencesModule],
})
export class RecurringModule {}
