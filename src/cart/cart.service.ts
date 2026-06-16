import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { CartItem } from './entities/cart-item.entity';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartItemsRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  private buildCartSummary(cartItems: CartItem[]) {
    const items = cartItems.map((cartItem) => ({
      id: cartItem.id,
      quantity: cartItem.quantity,
      productId: cartItem.productId,
      product: cartItem.product,
      lineTotal: Number(
        (cartItem.quantity * cartItem.product.price).toFixed(2),
      ),
    }));

    const subtotal = Number(
      items.reduce((total, item) => total + item.lineTotal, 0).toFixed(2),
    );
    const totalItems = items.reduce((total, item) => total + item.quantity, 0);

    return {
      totalItems,
      subtotal,
      items,
    };
  }

  async getCart(userId: string) {
    const cartItems = await this.cartItemsRepository.find({
      where: { userId },
      relations: {
        product: {
          category: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return this.buildCartSummary(cartItems);
  }

  async addItem(userId: string, addCartItemDto: AddCartItemDto) {
    const product = await this.productsRepository.findOne({
      where: { id: addCartItemDto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    const existingItem = await this.cartItemsRepository.findOne({
      where: {
        userId,
        productId: addCartItemDto.productId,
      },
      relations: {
        product: true,
      },
    });

    const nextQuantity =
      (existingItem?.quantity ?? 0) + Number(addCartItemDto.quantity);

    if (nextQuantity > product.stock) {
      throw new BadRequestException(
        'Requested quantity exceeds the available stock.',
      );
    }

    const cartItem = existingItem
      ? Object.assign(existingItem, { quantity: nextQuantity })
      : this.cartItemsRepository.create({
          userId,
          productId: product.id,
          quantity: addCartItemDto.quantity,
        });

    await this.cartItemsRepository.save(cartItem);
    return this.getCart(userId);
  }

  async updateItem(
    userId: string,
    cartItemId: string,
    updateCartItemDto: UpdateCartItemDto,
  ) {
    const cartItem = await this.cartItemsRepository.findOne({
      where: { id: cartItemId, userId },
      relations: {
        product: true,
      },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found.');
    }

    if (updateCartItemDto.quantity > cartItem.product.stock) {
      throw new BadRequestException(
        'Requested quantity exceeds the available stock.',
      );
    }

    cartItem.quantity = updateCartItemDto.quantity;
    await this.cartItemsRepository.save(cartItem);
    return this.getCart(userId);
  }

  async removeItem(userId: string, cartItemId: string) {
    const cartItem = await this.cartItemsRepository.findOne({
      where: { id: cartItemId, userId },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found.');
    }

    await this.cartItemsRepository.remove(cartItem);
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    await this.cartItemsRepository.delete({ userId });
    return this.getCart(userId);
  }
}
