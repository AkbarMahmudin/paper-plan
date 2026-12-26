import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@thallesp/nestjs-better-auth';
import {
  CreateRecurringRuleBody,
  endpoints,
  ResponseOf,
  UpdateRecurringRuleBody,
} from '@repo/shared-types';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe.js';
import { RecurringRulesService } from './recurring-rules.service.js';

@Controller('recurring-rules')
@UseGuards(AuthGuard)
export class RecurringRulesController {
  constructor(private readonly service: RecurringRulesService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(endpoints['recurringRules.create'].body)) body: CreateRecurringRuleBody,
  ): Promise<ResponseOf<'recurringRules.create'>> {
    return { data: await this.service.create(body) };
  }

  @Get()
  async findAll(): Promise<ResponseOf<'recurringRules.list'>> {
    return { data: await this.service.findAll() };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(endpoints['recurringRules.update'].body)) body: UpdateRecurringRuleBody,
  ): Promise<ResponseOf<'recurringRules.update'>> {
    return { data: await this.service.update(id, body) };
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async stop(@Param('id', ParseUUIDPipe) id: string): Promise<ResponseOf<'recurringRules.stop'>> {
    await this.service.stop(id);
  }
}
