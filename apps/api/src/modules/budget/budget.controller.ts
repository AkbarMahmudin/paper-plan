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
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@thallesp/nestjs-better-auth';
import {
  CreateBudgetBody,
  endpoints,
  ListBudgetsQuery,
  ResponseOf,
  UpdateBudgetBody,
} from '@repo/shared-types';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { BudgetService } from './budget.service.js';

@Controller('budgets')
@UseGuards(AuthGuard)
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(endpoints['budgets.create'].body)) body: CreateBudgetBody,
  ): Promise<ResponseOf<'budgets.create'>> {
    return { data: await this.budgetService.create(body) };
  }

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(endpoints['budgets.list'].query)) query: ListBudgetsQuery,
  ): Promise<ResponseOf<'budgets.list'>> {
    return { data: await this.budgetService.findAll(query) };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(endpoints['budgets.update'].body)) body: UpdateBudgetBody,
  ): Promise<ResponseOf<'budgets.update'>> {
    return { data: await this.budgetService.update(id, body) };
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<ResponseOf<'budgets.remove'>> {
    await this.budgetService.remove(id);
  }
}
