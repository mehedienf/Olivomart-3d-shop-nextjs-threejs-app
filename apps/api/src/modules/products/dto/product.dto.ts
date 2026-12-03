import {
  IsBoolean,
  IsIn,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import type { ZoneId } from '@3dshop/shared';

const PRODUCT_ZONES: ZoneId[] = [
  'grocery',
  'snacks_beverages',
  'electronics',
  'household',
  'personal_care',
  'stationery',
  'kitchen',
  'promotional',
];

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  sku: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(2)
  slug: string;

  @IsString()
  @MinLength(4)
  description: string;

  @IsMongoId()
  categoryId: string;

  @IsIn(PRODUCT_ZONES)
  zoneId: ZoneId;

  @IsInt()
  @Min(0)
  priceCents: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discountPriceCents?: number | null;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @IsString()
  modelUrl?: string | null;

  @IsOptional()
  @IsString()
  boxColor?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  weightGrams?: number | null;

  @IsInt()
  @Min(0)
  stockQuantity: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  priceCents?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  discountPriceCents?: number | null;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @IsString()
  modelUrl?: string | null;

  @IsOptional()
  @IsString()
  boxColor?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateStockDto {
  @IsInt()
  @Min(0)
  stockQuantity: number;
}
