import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, type HydratedDocument } from 'mongoose';
import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@3dshop/shared';

export type OrderDocument = HydratedDocument<Order>;

@Schema({ _id: false })
export class OrderItemSnapshot {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ required: true })
  skuSnapshot: string;

  @Prop({ required: true })
  productNameSnapshot: string;

  @Prop({ required: true, min: 0 })
  unitPriceCentsSnapshot: number;

  @Prop({ required: true, min: 1 })
  quantity: number;

  @Prop({ required: true, min: 0 })
  lineTotalCents: number;
}

const OrderItemSnapshotSchema = SchemaFactory.createForClass(OrderItemSnapshot);

@Schema({ _id: false })
export class ShippingSnapshot {
  @Prop({ required: true, trim: true })
  recipientName: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ required: true, trim: true })
  address: string;

  @Prop({ trim: true })
  instructions?: string;
}

const ShippingSnapshotSchema = SchemaFactory.createForClass(ShippingSnapshot);

@Schema({ _id: false })
export class OrderStatusEvent {
  @Prop({ required: true })
  fromStatus: string;

  @Prop({ required: true })
  toStatus: string;

  @Prop({ default: 'system' })
  changedBy: string;

  @Prop()
  reason?: string;

  @Prop({ default: () => new Date() })
  changedAt: Date;
}

const OrderStatusEventSchema = SchemaFactory.createForClass(OrderStatusEvent);

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true, unique: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null, index: true })
  userId?: Types.ObjectId | null;

  @Prop({ type: String, default: null, index: true })
  guestSessionId?: string | null;

  @Prop({ type: String, default: null })
  idempotencyKey?: string | null;

  @Prop({
    required: true,
    enum: [
      'PENDING',
      'CONFIRMED',
      'PROCESSING',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
    ],
    default: 'PENDING',
  })
  status: OrderStatus;

  @Prop({
    required: true,
    enum: ['COD', 'SSLCOMMERZ', 'BKASH'],
    default: 'COD',
  })
  paymentMethod: PaymentMethod;

  @Prop({
    required: true,
    enum: ['PENDING', 'VERIFIED', 'FAILED', 'REFUNDED'],
    default: 'PENDING',
  })
  paymentStatus: PaymentStatus;

  @Prop({ type: String, default: null })
  providerTransactionId?: string | null;

  @Prop({ type: [OrderItemSnapshotSchema], required: true })
  items: OrderItemSnapshot[];

  @Prop({ required: true, min: 0 })
  subtotalCents: number;

  @Prop({ required: true, min: 0 })
  discountCents: number;

  @Prop({ required: true, min: 0 })
  deliveryChargeCents: number;

  @Prop({ required: true, min: 0 })
  totalCents: number;

  @Prop({ type: ShippingSnapshotSchema, required: true })
  shipping: ShippingSnapshot;

  @Prop({ type: [OrderStatusEventSchema], default: [] })
  statusHistory: OrderStatusEvent[];

  createdAt?: Date;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
