import { Injectable } from '@nestjs/common';
import {
  ApproveOccurrenceBody,
  ListOccurrencesQuery,
} from '@repo/shared-types';
import { RecurringRulesService } from '../recurring-rules/recurring-rules.service.js';

@Injectable()
export class RecurringOccurrencesService {
  constructor(private readonly recurringRulesService: RecurringRulesService) {}

  findAll(query: ListOccurrencesQuery) {
    return this.recurringRulesService.listOccurrences(query);
  }

  approve(id: string, body: ApproveOccurrenceBody) {
    return this.recurringRulesService.approveOccurrence(id, body);
  }

  skip(id: string) {
    return this.recurringRulesService.skipOccurrence(id);
  }
}
