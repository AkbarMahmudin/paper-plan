import { Module } from '@nestjs/common';
import { SourceService } from './source.service.js';
import { SourceController } from './source.controller.js';
import { SourceRepository } from './source.repository.js';

@Module({
  controllers: [SourceController],
  providers: [SourceService, SourceRepository],
})
export class SourceModule {}
