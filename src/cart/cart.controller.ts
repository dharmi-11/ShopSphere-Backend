import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetUser } from '../common/decorators/get-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@ApiTags('Cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user cart' })
  getCart(@GetUser() user: { sub: string }) {
    return this.cartService.getCart(user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Add product to cart' })
  addItem(
    @GetUser() user: { sub: string },
    @Body() addCartItemDto: AddCartItemDto,
  ) {
    return this.cartService.addItem(user.sub, addCartItemDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update cart item quantity' })
  updateItem(
    @GetUser() user: { sub: string },
    @Param('id') id: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(user.sub, id, updateCartItemDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove item from cart' })
  removeItem(@GetUser() user: { sub: string }, @Param('id') id: string) {
    return this.cartService.removeItem(user.sub, id);
  }
}
