import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import type { CartSummaryDto } from '@3dshop/shared';
import { Cart, type CartDocument } from './schemas/cart.schema';
import { Product, type ProductDocument } from '../products/schemas/product.schema';
import { calculateCartTotals } from '../../common/pricing';

export interface CartOwner {
  userId?: string;
  guestSessionId?: string;
}

@Injectable()
export class CartService {
  private readonly deliveryFlatFeeCents: number;
  private readonly freeDeliveryThresholdCents: number;

  constructor(
    @InjectModel(Cart.name) private readonly cartModel: Model<CartDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    configService: ConfigService,
  ) {
    this.deliveryFlatFeeCents = Number(
      configService.get('DELIVERY_FLAT_FEE_CENTS', 500),
    );
    this.freeDeliveryThresholdCents = Number(
      configService.get('FREE_DELIVERY_THRESHOLD_CENTS', 5000),
    );
  }

  private resolveOwnerQuery(owner: CartOwner): Record<string, unknown> {
    if (owner.userId && Types.ObjectId.isValid(owner.userId)) {
      return { userId: new Types.ObjectId(owner.userId) };
    }
    if (owner.guestSessionId?.trim()) {
      return { guestSessionId: owner.guestSessionId.trim() };
    }
    throw new BadRequestException(
      'Either a Bearer token or x-guest-session-id header is required for cart access',
    );
  }

  async getOrCreateCart(owner: CartOwner): Promise<CartDocument> {
    const query = this.resolveOwnerQuery(owner);
    let cart = await this.cartModel.findOne(query);
    if (!cart) {
      cart = await this.cartModel.create({
        ...query,
        items: [],
      });
    }
    return cart;
  }

  async getCartSummary(owner: CartOwner): Promise<CartSummaryDto> {
    const cart = await this.getOrCreateCart(owner);
    return this.buildSummary(cart);
  }

  async addItem(
    owner: CartOwner,
    productId: string,
    quantity: number,
  ): Promise<CartSummaryDto> {
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('Invalid product id');
    }

    const product = await this.productModel.findById(productId).lean();
    if (!product || !product.isActive) {
      throw new NotFoundException('Product not found or unavailable');
    }

    const cart = await this.getOrCreateCart(owner);
    const existing = cart.items.find((i) => i.productId.toString() === productId);
    const nextQty = (existing?.quantity ?? 0) + quantity;

    if (nextQty > product.stockQuantity) {
      throw new BadRequestException(
        `Only ${product.stockQuantity} unit(s) of "${product.name}" available in stock`,
      );
    }

    if (existing) {
      existing.quantity = nextQty;
    } else {
      cart.items.push({
        productId: new Types.ObjectId(productId),
        quantity: nextQty,
      });
    }

    await cart.save();
    return this.buildSummary(cart);
  }

  async updateItemQuantity(
    owner: CartOwner,
    productId: string,
    quantity: number,
  ): Promise<CartSummaryDto> {
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('Invalid product id');
    }

    const cart = await this.getOrCreateCart(owner);
    const idx = cart.items.findIndex((i) => i.productId.toString() === productId);
    if (idx === -1) {
      throw new NotFoundException('Item not found in cart');
    }

    if (quantity <= 0) {
      cart.items.splice(idx, 1);
    } else {
      const product = await this.productModel.findById(productId).lean();
      if (!product || !product.isActive) {
        throw new NotFoundException('Product is no longer available');
      }
      if (quantity > product.stockQuantity) {
        throw new BadRequestException(
          `Only ${product.stockQuantity} unit(s) of "${product.name}" available in stock`,
        );
      }
      cart.items[idx]!.quantity = quantity;
    }

    await cart.save();
    return this.buildSummary(cart);
  }

  async removeItem(owner: CartOwner, productId: string): Promise<CartSummaryDto> {
    const cart = await this.getOrCreateCart(owner);
    cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
    await cart.save();
    return this.buildSummary(cart);
  }

  async clearCart(owner: CartOwner): Promise<CartSummaryDto> {
    const cart = await this.getOrCreateCart(owner);
    cart.items = [];
    await cart.save();
    return this.buildSummary(cart);
  }

  private async buildSummary(cart: CartDocument): Promise<CartSummaryDto> {
    const productIds = cart.items.map((item) => item.productId);
    const products =
      productIds.length > 0
        ? await this.productModel.find({ _id: { $in: productIds } }).lean()
        : [];

    const productMap = new Map(products.map((p) => [p._id.toString(), p]));
    const entries = cart.items
      .map((line) => {
        const p = productMap.get(line.productId.toString());
        if (!p) return null;
        return {
          product: {
            id: p._id.toString(),
            sku: p.sku,
            name: p.name,
            imageUrl: p.imageUrl ?? null,
            boxColor: p.boxColor,
            priceCents: p.priceCents,
            discountPriceCents: p.discountPriceCents ?? null,
            stockQuantity: p.stockQuantity,
            isActive: p.isActive,
          },
          quantity: line.quantity,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const totals = calculateCartTotals(
      entries,
      this.deliveryFlatFeeCents,
      this.freeDeliveryThresholdCents,
    );

    return {
      cartId: cart._id.toString(),
      ...totals,
    };
  }
}
