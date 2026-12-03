import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';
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

export class CreateCategoryDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(2)
  slug: string;

  @IsIn(PRODUCT_ZONES)
  zoneId: ZoneId;

  @IsOptional()
  @IsString()
  accentColor?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
