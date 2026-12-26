import { Module } from '@nestjs/common';
import { TransferService } from './transfer.service.js';
import { TransferController } from './transfer.controller.js';
import { TransferRepository } from './transfer.repository.js';

@Module({
  controllers: [TransferController],
  providers: [TransferService, TransferRepository],
})
export class TransferModule {}
