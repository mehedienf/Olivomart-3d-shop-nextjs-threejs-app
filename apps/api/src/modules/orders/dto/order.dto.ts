import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import type { OrderStatus, PaymentMethod } from '@3dshop/shared';

export class CreateOrderDto {
  @IsString()
  @MinLength(2)
  recipientName: string;

  @IsString()
  @MinLength(6)
  phone: string;

  @IsString()
  @MinLength(5)
  address: string;

  @IsOptional()
  @IsString()
  instructions?: string;

  @IsIn(['COD', 'SSLCOMMERZ', 'BKASH'])
  paymentMethod: PaymentMethod;

  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}

export class UpdateOrderStatusDto {
  @IsIn([
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ])
  status: OrderStatus;

  @IsOptional()
  @IsString()
  reason?: string;
}
