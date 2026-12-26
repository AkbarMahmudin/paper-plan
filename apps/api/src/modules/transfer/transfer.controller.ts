import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { TransferService } from './transfer.service.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import {
  endpoints,
  ResponseOf,
  type CreateTransferBody,
  type ListTransfersQuery,
  type UpdateTransferBody,
} from '@repo/shared-types';
import { AuthGuard } from '@thallesp/nestjs-better-auth';

@Controller('transfers')
@UseGuards(AuthGuard)
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(endpoints['transfers.create'].body))
    createTransferDto: CreateTransferBody,
  ): Promise<ResponseOf<'transfers.create'>> {
    const created = await this.transferService.create(createTransferDto);

    return {
      data: created,
    };
  }

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(endpoints['transfers.list'].query)) query: ListTransfersQuery,
  ): Promise<ResponseOf<'transfers.list'>> {
    return this.transferService.findAll(query);
  }

  // @Get(':id')
  // findOne(@Param('id', ParseUUIDPipe) id: string) {
  //   return this.transferService.findOne(id);
  // }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(endpoints['transfers.update'].body))
    updateTransferDto: UpdateTransferBody,
  ): Promise<ResponseOf<'transfers.update'>> {
    return {
      data: await this.transferService.update(id, updateTransferDto),
    };
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<ResponseOf<'transfers.remove'>> {
    await this.transferService.remove(id);
  }
}
