import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createSlug } from '../common/utils/slug.util';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async findAll() {
    return this.categoriesRepository.find({
      order: {
        name: 'ASC',
      },
    });
  }

  async findById(id: string) {
    const category = await this.categoriesRepository.findOne({ where: { id } });

    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    return category;
  }

  private async ensureUniqueSlug(slug: string, ignoreId?: string) {
    const existingCategory = await this.categoriesRepository.findOne({
      where: { slug },
    });

    if (existingCategory && existingCategory.id !== ignoreId) {
      throw new BadRequestException(
        'A category with a similar name already exists.',
      );
    }
  }

  async create(createCategoryDto: CreateCategoryDto) {
    const slug = createSlug(createCategoryDto.name);
    await this.ensureUniqueSlug(slug);

    const category = this.categoriesRepository.create({
      ...createCategoryDto,
      slug,
    });

    return this.categoriesRepository.save(category);
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.findById(id);

    if (updateCategoryDto.name) {
      const slug = createSlug(updateCategoryDto.name);
      await this.ensureUniqueSlug(slug, id);
      category.slug = slug;
    }

    Object.assign(category, updateCategoryDto);
    return this.categoriesRepository.save(category);
  }

  async remove(id: string) {
    const category = await this.findById(id);
    await this.categoriesRepository.remove(category);
    return { message: 'Category deleted successfully.' };
  }
}
