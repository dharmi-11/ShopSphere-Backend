import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { UserRole } from '../common/enums/role.enum';
import { createSlug } from '../common/utils/slug.util';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';

const seedCategories = [
  {
    name: 'Electronics',
    description: 'Smart gadgets, accessories, and lifestyle electronics.',
  },
  {
    name: 'Fashion',
    description: 'Wardrobe essentials and seasonal picks.',
  },
  {
    name: 'Home Essentials',
    description: 'Practical products to upgrade your home setup.',
  },
  {
    name: 'Books',
    description: 'Popular reads for learning and leisure.',
  },
];

const seedProducts = [
  {
    name: 'Aurora Wireless Headphones',
    description:
      'Noise-cancelling over-ear headphones with soft cushions and 40-hour battery life.',
    price: 5999,
    stock: 18,
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    categoryName: 'Electronics',
  },
  {
    name: 'Nimbus Smart Watch',
    description:
      'Fitness-focused smartwatch with heart-rate tracking and AMOLED display.',
    price: 8499,
    stock: 12,
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    categoryName: 'Electronics',
  },
  {
    name: 'Classic Denim Jacket',
    description:
      'Versatile unisex denim jacket with relaxed fit and durable stitching.',
    price: 2499,
    stock: 20,
    imageUrl:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    categoryName: 'Fashion',
  },
  {
    name: 'Minimal Table Lamp',
    description:
      'Warm ambient lighting with modern matte finish for study tables and work desks.',
    price: 1799,
    stock: 15,
    imageUrl:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    categoryName: 'Home Essentials',
  },
  {
    name: 'Everyday Ceramic Mug Set',
    description:
      'Set of four ceramic mugs designed for coffee, tea, and cozy breaks.',
    price: 999,
    stock: 30,
    imageUrl:
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
    categoryName: 'Home Essentials',
  },
  {
    name: 'The Startup Mindset',
    description:
      'Beginner-friendly guide to building digital products and understanding business basics.',
    price: 699,
    stock: 40,
    imageUrl:
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    categoryName: 'Books',
  },
];

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async seed() {
    for (const categoryData of seedCategories) {
      const existingCategory = await this.categoriesRepository.findOne({
        where: { slug: createSlug(categoryData.name) },
      });

      if (!existingCategory) {
        await this.categoriesRepository.save(
          this.categoriesRepository.create({
            ...categoryData,
            slug: createSlug(categoryData.name),
          }),
        );
      }
    }

    const categories = await this.categoriesRepository.find();
    const categoryMap = new Map(
      categories.map((category) => [category.name, category]),
    );

    for (const productData of seedProducts) {
      const existingProduct = await this.productsRepository.findOne({
        where: { slug: createSlug(productData.name) },
      });

      if (!existingProduct) {
        const category = categoryMap.get(productData.categoryName);
        await this.productsRepository.save(
          this.productsRepository.create({
            name: productData.name,
            slug: createSlug(productData.name),
            description: productData.description,
            price: productData.price,
            stock: productData.stock,
            imageUrl: productData.imageUrl,
            categoryId: category?.id ?? null,
            category: category ?? null,
          }),
        );
      }
    }

    const defaultUsers = [
      {
        name: 'ShopSphere Admin',
        email: 'admin@shopsphere.com',
        password: 'Admin@123',
        role: UserRole.ADMIN,
        phone: '+91 9876543210',
        address: 'Admin Office, Jaipur',
      },
      {
        name: 'Demo User',
        email: 'user@shopsphere.com',
        password: 'User@123',
        role: UserRole.USER,
        phone: '+91 9123456780',
        address: 'Student Hostel, Jaipur',
      },
    ];

    for (const userData of defaultUsers) {
      const existingUser = await this.usersRepository.findOne({
        where: { email: userData.email },
      });

      if (!existingUser) {
        await this.usersRepository.save(
          this.usersRepository.create({
            ...userData,
            password: await bcrypt.hash(userData.password, 10),
          }),
        );
      }
    }

    return {
      message: 'Seed completed successfully.',
      demoCredentials: {
        admin: {
          email: 'admin@shopsphere.com',
          password: 'Admin@123',
        },
        user: {
          email: 'user@shopsphere.com',
          password: 'User@123',
        },
      },
    };
  }
}
