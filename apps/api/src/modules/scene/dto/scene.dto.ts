import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsMongoId,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import type { ZoneId } from '@3dshop/shared';

export class ShelfSlotInputDto {
  @IsInt()
  @Min(0)
  slotIndex: number;

  @IsInt()
  @Min(0)
  @Max(3)
  tier: number;

  @IsIn([-1, 1])
  side: -1 | 1;

  @IsMongoId()
  productId: string;
}

export class UpsertShelfSceneDto {
  @IsString()
  zoneId: ZoneId;

  @IsString()
  aisleCode: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ShelfSlotInputDto)
  slots: ShelfSlotInputDto[];
}
