import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { ProductsService } from '../products/products.service';
import { OrdersService } from '../orders/orders.service';
import { Order } from '../orders/entities/order.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly productsService: ProductsService,
    private readonly ordersService: OrdersService,
  ) {}

  async getOverview() {
    const [
      productsCount,
      usersCount,
      recentOrders,
      lowStockProducts,
      allOrders,
    ] = await Promise.all([
      this.productsRepository.count(),
      this.usersRepository.count(),
      this.ordersRepository.find({
        order: {
          createdAt: 'DESC',
        },
        take: 5,
      }),
      this.productsRepository.find({
        where: {
          stock: LessThanOrEqual(5),
        },
      }),
      this.ordersRepository.find(),
    ]);

    const totalRevenue = Number(
      allOrders.reduce((sum, order) => sum + order.total, 0).toFixed(2),
    );

    return {
      counts: {
        users: usersCount,
        products: productsCount,
        orders: allOrders.length,
      },
      totalRevenue,
      recentOrders,
      lowStockProducts,
    };
  }

  getAllOrders() {
    return this.ordersService.getAllOrders();
  }

  getAllProducts() {
    return this.productsService.findAll({});
  }
}
