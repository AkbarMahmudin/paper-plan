import { Module } from '@nestjs/common';
import { RecurringRulesModule } from './recurring-rules/recurring-rules.module';
import { RecurringOccurrencesModule } from './recurring-occurrences/recurring-occurrences.module';

@Module({
  imports: [RecurringRulesModule, RecurringOccurrencesModule],
})
export class RecurringModule {}
