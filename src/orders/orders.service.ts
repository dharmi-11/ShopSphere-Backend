import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { OrderStatus } from '../common/enums/order-status.enum';
import { CartItem } from '../cart/entities/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderItem } from './entities/order-item.entity';
import { Order } from './entities/order.entity';
import { buildOrderSummary } from './orders.utils';

@Injectable()
export class OrdersService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(CartItem)
    private readonly cartItemsRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async checkout(userId: string, checkoutDto: CheckoutDto) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const cartItems = await this.cartItemsRepository.find({
      where: { userId },
      relations: {
        product: true,
      },
      order: {
        createdAt: 'ASC',
      },
    });

    if (cartItems.length === 0) {
      throw new BadRequestException('Your cart is empty.');
    }

    for (const cartItem of cartItems) {
      if (cartItem.quantity > cartItem.product.stock) {
        throw new BadRequestException(
          `Insufficient stock for ${cartItem.product.name}.`,
        );
      }
    }

    const { subtotal, total } = buildOrderSummary(
      cartItems.map((cartItem) => ({
        quantity: cartItem.quantity,
        unitPrice: cartItem.product.price,
      })),
    );

    const order = await this.dataSource.transaction(async (manager) => {
      const createdOrder = manager.create(Order, {
        userId,
        shippingAddress: checkoutDto.shippingAddress,
        paymentMethod: checkoutDto.paymentMethod,
        notes: checkoutDto.notes ?? null,
        status: OrderStatus.PENDING,
        subtotal,
        total,
        items: cartItems.map((cartItem) =>
          manager.create(OrderItem, {
            productId: cartItem.productId,
            productName: cartItem.product.name,
            productImageUrl: cartItem.product.imageUrl,
            unitPrice: cartItem.product.price,
            quantity: cartItem.quantity,
            lineTotal: Number(
              (cartItem.quantity * cartItem.product.price).toFixed(2),
            ),
          }),
        ),
      });

      const savedOrder = await manager.save(Order, createdOrder);

      // Stock should move together with the order so inventory stays accurate.
      for (const cartItem of cartItems) {
        cartItem.product.stock -= cartItem.quantity;
        await manager.save(Product, cartItem.product);
      }

      await manager.delete(CartItem, { userId });
      return savedOrder;
    });

    return this.getOrderById(userId, order.id);
  }

  async getMyOrders(userId: string) {
    return this.ordersRepository.find({
      where: { userId },
      relations: {
        items: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async getOrderById(userId: string, orderId: string) {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId, userId },
      relations: {
        items: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found.');
    }

    return order;
  }

  async getAllOrders() {
    return this.ordersRepository.find({
      relations: {
        items: true,
        user: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async updateOrderStatus(
    orderId: string,
    updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: {
        items: true,
        user: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found.');
    }

    order.status = updateOrderStatusDto.status;
    return this.ordersRepository.save(order);
  }
}
