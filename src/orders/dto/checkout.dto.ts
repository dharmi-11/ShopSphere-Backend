import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CheckoutDto {
  @ApiProperty({ example: '221B Baker Street, Jaipur, Rajasthan' })
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  shippingAddress: string;

  @ApiProperty({ example: 'Cash on Delivery' })
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  paymentMethod: string;

  @ApiPropertyOptional({ example: 'Please deliver between 4 PM and 6 PM.' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}
