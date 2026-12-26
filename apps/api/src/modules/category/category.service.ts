import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from './category.repository';
import {
  Category,
  CreateCategoryBody,
  ListCategoriesQuery,
  UpdateCategoryBody,
} from '@repo/shared-types';
import { Category as DbSource } from '../../infra/db/schema';

@Injectable()
export class CategoryService {
  constructor(private readonly repo: CategoryRepository) {}

  async create(createCategoryDto: CreateCategoryBody): Promise<Category> {
    const categoryCreated = await this.repo.create(createCategoryDto);

    return this.toCategory(categoryCreated);
  }

  async findAll(query: ListCategoriesQuery): Promise<Category[]> {
    const categories = await this.repo.findAll(query);

    return categories.map((category) => this.toCategory(category));
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.repo.findOne(id);
    if (!category) {
      throw new NotFoundException(`Category ${id} not found`);
    }

    return this.toCategory(category);
  }

  async update(id: string, updateCategoryDto: UpdateCategoryBody) {
    const { archived, ...categoryeChanges } = updateCategoryDto;
    const changes = {
      ...categoryeChanges,
      ...(archived === undefined ? {} : { archivedAt: archived ? new Date() : null }),
      updatedAt: new Date(),
    };
    const category = await this.repo.update(id, changes);
    if (!category) throw new NotFoundException(`Category ${id} not found`);

    return this.toCategory(category as DbSource);
  }

  async remove(id: string) {
    const removed = await this.repo.remove(id);
    if (!removed) throw new NotFoundException(`Category ${id} not found`);

    return removed;
  }

  private toCategory(category: DbSource): Category {
    return Category.parse({
      ...category,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
      archivedAt: category.archivedAt?.toISOString() ?? null,
    });
  }
}
