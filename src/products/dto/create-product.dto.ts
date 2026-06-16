import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Aurora Wireless Headphones' })
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  name: string;

  @ApiProperty({
    example:
      'Noise-cancelling wireless headphones with 40-hour battery backup.',
  })
  @IsString()
  @MinLength(10)
  @MaxLength(1200)
  description: string;

  @ApiProperty({ example: 5999 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  price: number;

  @ApiProperty({ example: 25 })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({
    example: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
  })
  @IsUrl()
  imageUrl: string;

  @ApiPropertyOptional({ example: 'category-uuid' })
  @IsOptional()
  @IsString()
  categoryId?: string;
}
