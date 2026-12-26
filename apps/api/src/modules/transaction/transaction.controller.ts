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
  CreateTransactionBody,
  endpoints,
  ListTransactionsQuery,
  PreviewTransactionBody,
  ResponseOf,
  UpdateTransactionBody,
} from '@repo/shared-types';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { TransactionService } from './transaction.service.js';

@Controller('transactions')
@UseGuards(AuthGuard)
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(endpoints['transactions.create'].body)) body: CreateTransactionBody,
  ): Promise<ResponseOf<'transactions.create'>> {
    return this.transactionService.create(body);
  }

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(endpoints['transactions.list'].query)) query: ListTransactionsQuery,
  ): Promise<ResponseOf<'transactions.list'>> {
    return this.transactionService.findAll(query);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(endpoints['transactions.update'].body)) body: UpdateTransactionBody,
  ): Promise<ResponseOf<'transactions.update'>> {
    return this.transactionService.update(id, body);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<ResponseOf<'transactions.remove'>> {
    await this.transactionService.remove(id);
  }

  @Post('preview')
  async preview(
    @Body(new ZodValidationPipe(endpoints['transactions.preview'].body)) body: PreviewTransactionBody,
  ): Promise<ResponseOf<'transactions.preview'>> {
    return { data: await this.transactionService.preview(body) };
  }
}
