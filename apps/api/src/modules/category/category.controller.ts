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
import { CategoryService } from './category.service';
import {
  CreateCategoryBody,
  endpoints,
  ListCategoriesQuery,
  ResponseOf,
  UpdateCategoryBody,
} from '@repo/shared-types';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(endpoints['categories.create'].body))
    createCategoryDto: CreateCategoryBody,
  ): Promise<ResponseOf<'categories.create'>> {
    const categoryCreated = await this.categoryService.create(createCategoryDto);

    return {
      data: categoryCreated,
    };
  }

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(endpoints['categories.list'].query)) query: ListCategoriesQuery,
  ): Promise<ResponseOf<'categories.list'>> {
    const categories = await this.categoryService.findAll(query);
    return {
      data: categories,
      meta: {
        page: 1,
        pageSize: 10,
        total: 10
      }
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<any> {
    return {
      data: await this.categoryService.findOne(id),
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(endpoints['categories.update'].body))
    updateCategoryDto: UpdateCategoryBody,
  ): Promise<ResponseOf<'categories.update'>> {
    return {
      data: await this.categoryService.update(id, updateCategoryDto),
    };
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<ResponseOf<'categories.remove'>> {
    const removed = await this.categoryService.remove(id);

    return {
      data: {
        id: removed.id,
        result: removed.result,
      },
    };
  }
}
