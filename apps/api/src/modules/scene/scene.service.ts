import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import type { ShelfSceneDto } from '@3dshop/shared';
import { ShelfScene, type ShelfSceneDocument } from './schemas/shelf-scene.schema';
import { Product, type ProductDocument } from '../products/schemas/product.schema';
import { Category, type CategoryDocument } from '../categories/schemas/category.schema';
import { mapProductToDto } from '../products/products.service';
import type { UpsertShelfSceneDto } from './dto/scene.dto';

@Injectable()
export class SceneService {
  constructor(
    @InjectModel(ShelfScene.name)
    private readonly shelfSceneModel: Model<ShelfSceneDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async getFullScene(): Promise<ShelfSceneDto[]> {
    const [shelves, products, categories] = await Promise.all([
      this.shelfSceneModel.find().sort({ shelfId: 1 }).lean(),
      this.productModel.find({ isActive: true }).lean(),
      this.categoryModel.find().lean(),
    ]);

    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c.name]));
    const productMap = new Map(
      products.map((p) => [
        p._id.toString(),
        mapProductToDto(p, categoryMap.get(p.categoryId.toString())),
      ]),
    );

    return shelves.map((shelf) => ({
      shelfId: shelf.shelfId,
      zoneId: shelf.zoneId,
      aisleCode: shelf.aisleCode,
      slots: shelf.slots
        .map((slot) => {
          const productId = slot.productId.toString();
          const product = productMap.get(productId);
          return {
            slotIndex: slot.slotIndex,
            tier: slot.tier,
            side: slot.side,
            productId,
            product,
          };
        })
        .filter((slot) => Boolean(slot.product)),
    }));
  }

  async upsertShelf(shelfId: string, dto: UpsertShelfSceneDto): Promise<ShelfSceneDto> {
    const slots = dto.slots.map((slot) => ({
      slotIndex: slot.slotIndex,
      tier: slot.tier,
      side: slot.side,
      productId: new Types.ObjectId(slot.productId),
    }));

    const updated = await this.shelfSceneModel
      .findOneAndUpdate(
        { shelfId },
        {
          $set: {
            shelfId,
            zoneId: dto.zoneId,
            aisleCode: dto.aisleCode,
            slots,
          },
        },
        { upsert: true, returnDocument: 'after' },
      )
      .lean();

    return {
      shelfId: updated.shelfId,
      zoneId: updated.zoneId,
      aisleCode: updated.aisleCode,
      slots: updated.slots.map((s) => ({
        slotIndex: s.slotIndex,
        tier: s.tier,
        side: s.side,
        productId: s.productId.toString(),
      })),
    };
  }
}
