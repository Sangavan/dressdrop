import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Size } from '../../generated/prisma/client.js';

export class StockItemDto {
  @IsEnum(Size)
  size!: Size;

  @IsInt()
  @Min(0)
  @Max(1000)
  quantity!: number;
}

export class CreateProductDto {
  @Matches(/^[A-Z0-9-]{2,20}$/, {
    message:
      'code must be 2-20 characters: capital letters, numbers or "-" (e.g. A102)',
  })
  code!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsInt()
  @Min(1)
  @Max(10_000_000)
  price!: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  color?: string;

  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @IsOptional()
  @IsString()
  festivalId?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StockItemDto)
  stock!: StockItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsUrl({}, { each: true })
  imageUrls?: string[];
}
