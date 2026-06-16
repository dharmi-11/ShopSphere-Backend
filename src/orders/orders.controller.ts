import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetUser } from '../common/decorators/get-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CheckoutDto } from './dto/checkout.dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Place an order from the current cart' })
  checkout(@GetUser() user: { sub: string }, @Body() checkoutDto: CheckoutDto) {
    return this.ordersService.checkout(user.sub, checkoutDto);
  }

  @Get('my-orders')
  @ApiOperation({ summary: 'Get current user order history' })
  getMyOrders(@GetUser() user: { sub: string }) {
    return this.ordersService.getMyOrders(user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single order for the current user' })
  getOrderById(@GetUser() user: { sub: string }, @Param('id') id: string) {
    return this.ordersService.getOrderById(user.sub, id);
  }
}
