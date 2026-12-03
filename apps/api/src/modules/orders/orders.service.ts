import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import type { OrderDto, OrderStatus } from '@3dshop/shared';
import { Order, type OrderDocument } from './schemas/order.schema';
import { Product, type ProductDocument } from '../products/schemas/product.schema';
import { CartService, type CartOwner } from '../cart/cart.service';
import type { CreateOrderDto } from './dto/order.dto';

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `OLV-${datePart}-${randomPart}`;
}

function mapOrderToDto(doc: Order & { _id: Types.ObjectId }): OrderDto {
  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    status: doc.status,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    items: doc.items.map((item) => ({
      productId: item.productId.toString(),
      skuSnapshot: item.skuSnapshot,
      productNameSnapshot: item.productNameSnapshot,
      unitPriceCentsSnapshot: item.unitPriceCentsSnapshot,
      quantity: item.quantity,
      lineTotalCents: item.lineTotalCents,
    })),
    subtotalCents: doc.subtotalCents,
    discountCents: doc.discountCents,
    deliveryChargeCents: doc.deliveryChargeCents,
    totalCents: doc.totalCents,
    shipping: {
      recipientName: doc.shipping.recipientName,
      phone: doc.shipping.phone,
      address: doc.shipping.address,
      instructions: doc.shipping.instructions,
    },
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
  };
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    private readonly cartService: CartService,
  ) {}

  async createFromCart(owner: CartOwner, dto: CreateOrderDto): Promise<OrderDto> {
    if (dto.idempotencyKey?.trim()) {
      const existing = await this.orderModel
        .findOne({ idempotencyKey: dto.idempotencyKey.trim() })
        .lean();
      if (existing) {
        return mapOrderToDto(existing);
      }
    }

    const cartSummary = await this.cartService.getCartSummary(owner);
    if (cartSummary.items.length === 0) {
      throw new BadRequestException('Cannot place an order with an empty cart');
    }
    if (cartSummary.hasUnavailableItems) {
      throw new ConflictException(
        'One or more items in your cart are out of stock or exceed available quantity',
      );
    }

    // Atomically reserve/decrement stock for each item with rollback on failure
    const reserved: Array<{ productId: string; quantity: number }> = [];
    try {
      for (const item of cartSummary.items) {
        const updated = await this.productModel.findOneAndUpdate(
          {
            _id: new Types.ObjectId(item.productId),
            isActive: true,
            stockQuantity: { $gte: item.quantity },
          },
          { $inc: { stockQuantity: -item.quantity } },
          { returnDocument: 'after' },
        );

        if (!updated) {
          throw new ConflictException(
            `Insufficient stock for "${item.name}". Please review your cart.`,
          );
        }
        reserved.push({ productId: item.productId, quantity: item.quantity });
      }
    } catch (error) {
      // Compensating rollback for any already-decremented items
      for (const item of reserved) {
        await this.productModel.updateOne(
          { _id: new Types.ObjectId(item.productId) },
          { $inc: { stockQuantity: item.quantity } },
        );
      }
      throw error;
    }

    const initialStatus: OrderStatus =
      dto.paymentMethod === 'COD' ? 'CONFIRMED' : 'PENDING';

    const order = await this.orderModel.create({
      orderNumber: generateOrderNumber(),
      userId: owner.userId ? new Types.ObjectId(owner.userId) : null,
      guestSessionId: owner.guestSessionId ?? null,
      idempotencyKey: dto.idempotencyKey?.trim() || null,
      status: initialStatus,
      paymentMethod: dto.paymentMethod,
      paymentStatus: 'PENDING',
      items: cartSummary.items.map((item) => ({
        productId: new Types.ObjectId(item.productId),
        skuSnapshot: item.sku,
        productNameSnapshot: item.name,
        unitPriceCentsSnapshot: item.unitPriceCents,
        quantity: item.quantity,
        lineTotalCents: item.lineTotalCents,
      })),
      subtotalCents: cartSummary.subtotalCents,
      discountCents: cartSummary.discountCents,
      deliveryChargeCents: cartSummary.deliveryChargeCents,
      totalCents: cartSummary.totalCents,
      shipping: {
        recipientName: dto.recipientName.trim(),
        phone: dto.phone.trim(),
        address: dto.address.trim(),
        instructions: dto.instructions?.trim(),
      },
      statusHistory: [
        {
          fromStatus: 'NONE',
          toStatus: initialStatus,
          changedBy: owner.userId ?? 'guest',
          reason: `Order placed via ${dto.paymentMethod}`,
          changedAt: new Date(),
        },
      ],
    });

    await this.cartService.clearCart(owner);
    return mapOrderToDto(order.toObject());
  }

  async findByOwner(owner: CartOwner): Promise<OrderDto[]> {
    const query: Record<string, unknown> = owner.userId
      ? { userId: new Types.ObjectId(owner.userId) }
      : owner.guestSessionId
        ? { guestSessionId: owner.guestSessionId }
        : { _id: null };

    const docs = await this.orderModel.find(query).sort({ createdAt: -1 }).lean();
    return docs.map(mapOrderToDto);
  }

  async findAllAdmin(): Promise<OrderDto[]> {
    const docs = await this.orderModel.find().sort({ createdAt: -1 }).limit(100).lean();
    return docs.map(mapOrderToDto);
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
    adminId: string,
    reason?: string,
  ): Promise<OrderDto> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid order id');
    }
    const order = await this.orderModel.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const previous = order.status;
    order.status = status;
    order.statusHistory.push({
      fromStatus: previous,
      toStatus: status,
      changedBy: adminId,
      reason,
      changedAt: new Date(),
    });
    await order.save();

    return mapOrderToDto(order.toObject());
  }
}
