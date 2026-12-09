import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { Category } from './entities/category.entity.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async createCategory(createCategoryDto: CreateCategoryDto) {
    if (await this.categoryRepo.findOneBy({ name: createCategoryDto.name }))
      throw new ConflictException('category name already exists');
    const category = this.categoryRepo.create(createCategoryDto);
    return await this.categoryRepo.save(category);
  }

  async getCategories() {
    return await this.categoryRepo.find();
  }
}
