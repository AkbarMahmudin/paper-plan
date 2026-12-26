import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@thallesp/nestjs-better-auth';
import {
  ApproveOccurrenceBody,
  endpoints,
  ListOccurrencesQuery,
  ResponseOf,
} from '@repo/shared-types';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe.js';
import { RecurringOccurrencesService } from './recurring-occurrences.service.js';

@Controller('recurring-occurrences')
@UseGuards(AuthGuard)
export class RecurringOccurrencesController {
  constructor(private readonly service: RecurringOccurrencesService) {}

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(endpoints['occurrences.list'].query)) query: ListOccurrencesQuery,
  ): Promise<ResponseOf<'occurrences.list'>> {
    return this.service.findAll(query);
  }

  @Post(':id/approve')
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(endpoints['occurrences.approve'].body)) body: ApproveOccurrenceBody,
  ): Promise<ResponseOf<'occurrences.approve'>> {
    return this.service.approve(id, body);
  }

  @Post(':id/skip')
  async skip(@Param('id', ParseUUIDPipe) id: string): Promise<ResponseOf<'occurrences.skip'>> {
    return { data: await this.service.skip(id) };
  }
}
