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
} from '@nestjs/common';
import { SourceService } from './source.service';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  CreateSourceBody,
  endpoints,
  ListSourcesQuery,
  ResponseOf,
  UpdateSourceBody,
} from '@repo/shared-types';

@Controller('sources')
export class SourceController {
  constructor(private readonly sourceService: SourceService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(endpoints['sources.create'].body))
    createSourceDto: CreateSourceBody,
  ): Promise<ResponseOf<'sources.create'>> {
    const sourceCreated = await this.sourceService.create(createSourceDto);

    return {
      data: sourceCreated,
    };
  }

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(endpoints['sources.list'].query)) query: ListSourcesQuery,
  ): Promise<ResponseOf<'sources.list'>> {
    const listSources = await this.sourceService.findAll(query);
    return {
      data: listSources,
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<any> {
    return {
      data: await this.sourceService.findOne(id),
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(endpoints['sources.update'].body))
    updateSourceDto: UpdateSourceBody,
  ): Promise<ResponseOf<'sources.update'>> {
    const sourceUpdated = await this.sourceService.update(id, updateSourceDto);
    return {
      data: sourceUpdated,
    };
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<ResponseOf<'sources.remove'>> {
    const sourceRemoved = await this.sourceService.remove(id);

    return {
      data: {
        id: sourceRemoved,
        result: 'deleted',
      },
    };
  }
}
