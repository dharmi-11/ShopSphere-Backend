import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { createSlug } from '../common/utils/slug.util';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  private async ensureUniqueSlug(baseSlug: string, ignoreId?: string) {
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const existingProduct = await this.productsRepository.findOne({
        where: { slug },
      });

      if (!existingProduct || existingProduct.id === ignoreId) {
        return slug;
      }

      counter += 1;
      slug = `${baseSlug}-${counter}`;
    }
  }

  private async resolveCategory(categoryId?: string) {
    if (!categoryId) {
      return null;
    }

    const category = await this.categoriesRepository.findOne({
      where: { id: categoryId },
    });

    if (!category) {
      throw new BadRequestException('Selected category does not exist.');
    }

    return category;
  }

  private applySorting(
    sortBy: QueryProductsDto['sortBy'],
    queryBuilder: ReturnType<Repository<Product>['createQueryBuilder']>,
  ) {
    switch (sortBy) {
      case 'price-asc':
        queryBuilder.orderBy('product.price', 'ASC');
        break;
      case 'price-desc':
        queryBuilder.orderBy('product.price', 'DESC');
        break;
      case 'name-asc':
        queryBuilder.orderBy('product.name', 'ASC');
        break;
      default:
        queryBuilder.orderBy('product.createdAt', 'DESC');
    }
  }

  async findAll(queryDto: QueryProductsDto) {
    const queryBuilder = this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    if (queryDto.search) {
      queryBuilder.andWhere(
        '(LOWER(product.name) LIKE LOWER(:search) OR LOWER(product.description) LIKE LOWER(:search))',
        { search: `%${queryDto.search}%` },
      );
    }

    if (queryDto.category) {
      queryBuilder.andWhere('LOWER(category.slug) = LOWER(:category)', {
        category: queryDto.category,
      });
    }

    if (queryDto.minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', {
        minPrice: queryDto.minPrice,
      });
    }

    if (queryDto.maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', {
        maxPrice: queryDto.maxPrice,
      });
    }

    this.applySorting(queryDto.sortBy, queryBuilder);

    const [products, total] = await queryBuilder.getManyAndCount();

    return {
      total,
      items: products,
    };
  }

  async findById(id: string) {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    return product;
  }

  async findBySlug(slug: string) {
    const product = await this.productsRepository.findOne({
      where: { slug },
      relations: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    return product;
  }

  async create(createProductDto: CreateProductDto) {
    const category = await this.resolveCategory(createProductDto.categoryId);
    const slug = await this.ensureUniqueSlug(createSlug(createProductDto.name));
    const product = this.productsRepository.create({
      ...createProductDto,
      slug,
      category,
      categoryId: category?.id ?? null,
    });

    return this.productsRepository.save(product);
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.findById(id);

    if (updateProductDto.name) {
      product.slug = await this.ensureUniqueSlug(
        createSlug(updateProductDto.name),
        id,
      );
    }

    if (updateProductDto.categoryId !== undefined) {
      const category = await this.resolveCategory(updateProductDto.categoryId);
      product.category = category;
      product.categoryId = category?.id ?? null;
    }

    Object.assign(product, {
      ...updateProductDto,
      categoryId: product.categoryId,
    });

    return this.productsRepository.save(product);
  }

  async remove(id: string) {
    const product = await this.findById(id);
    await this.productsRepository.remove(product);
    return { message: 'Product deleted successfully.' };
  }
}
