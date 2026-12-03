import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import type { ProductDto, ZoneId } from '@3dshop/shared';
import { Product, type ProductDocument } from './schemas/product.schema';
import {
  Category,
  type CategoryDocument,
} from '../categories/schemas/category.schema';
import type {
  CreateProductDto,
  UpdateProductDto,
} from './dto/product.dto';
import { getEffectivePriceCents } from '../../common/pricing';

export function mapProductToDto(
  doc: Product & { _id: Types.ObjectId },
  categoryName?: string,
): ProductDto {
  const effectivePriceCents = getEffectivePriceCents(
    doc.priceCents,
    doc.discountPriceCents,
  );
  return {
    id: doc._id.toString(),
    sku: doc.sku,
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    categoryId: doc.categoryId.toString(),
    categoryName,
    zoneId: doc.zoneId,
    priceCents: doc.priceCents,
    discountPriceCents: doc.discountPriceCents ?? null,
    effectivePriceCents,
    imageUrl: doc.imageUrl ?? null,
    modelUrl: doc.modelUrl ?? null,
    boxColor: doc.boxColor,
    weightGrams: doc.weightGrams ?? null,
    stockQuantity: doc.stockQuantity,
    isAvailable: doc.isActive && doc.stockQuantity > 0,
    isActive: doc.isActive,
  };
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async findAll(filters: {
    zoneId?: ZoneId;
    categoryId?: string;
    search?: string;
    includeInactive?: boolean;
  }): Promise<ProductDto[]> {
    const query: Record<string, unknown> = {};
    if (!filters.includeInactive) {
      query.isActive = true;
    }
    if (filters.zoneId) {
      query.zoneId = filters.zoneId;
    }
    if (filters.categoryId && Types.ObjectId.isValid(filters.categoryId)) {
      query.categoryId = new Types.ObjectId(filters.categoryId);
    }
    if (filters.search?.trim()) {
      const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
        { sku: { $regex: escaped, $options: 'i' } },
      ];
    }

    const [products, categories] = await Promise.all([
      this.productModel.find(query).sort({ createdAt: -1 }).lean(),
      this.categoryModel.find().lean(),
    ]);

    const categoryMap = new Map(
      categories.map((cat) => [cat._id.toString(), cat.name]),
    );

    return products.map((p) =>
      mapProductToDto(p, categoryMap.get(p.categoryId.toString())),
    );
  }

  async findById(id: string): Promise<ProductDto> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid product id');
    }
    const product = await this.productModel.findById(id).lean();
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    const category = await this.categoryModel.findById(product.categoryId).lean();
    return mapProductToDto(product, category?.name);
  }

  async create(dto: CreateProductDto): Promise<ProductDto> {
    const sku = dto.sku.trim().toUpperCase();
    const slug = dto.slug.trim().toLowerCase();

    const duplicate = await this.productModel
      .findOne({ $or: [{ sku }, { slug }] })
      .lean();
    if (duplicate) {
      throw new ConflictException('Product with this SKU or slug already exists');
    }

    const category = await this.categoryModel.findById(dto.categoryId).lean();
    if (!category) {
      throw new BadRequestException('Referenced category does not exist');
    }

    const created = await this.productModel.create({
      sku,
      name: dto.name.trim(),
      slug,
      description: dto.description.trim(),
      categoryId: new Types.ObjectId(dto.categoryId),
      zoneId: dto.zoneId,
      priceCents: dto.priceCents,
      discountPriceCents: dto.discountPriceCents ?? null,
      imageUrl: dto.imageUrl ?? null,
      modelUrl: dto.modelUrl ?? null,
      boxColor: dto.boxColor ?? category.accentColor,
      weightGrams: dto.weightGrams ?? null,
      stockQuantity: dto.stockQuantity,
      isActive: dto.isActive ?? true,
    });

    return mapProductToDto(created.toObject(), category.name);
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductDto> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid product id');
    }
    const updated = await this.productModel
      .findByIdAndUpdate(id, { $set: dto }, { returnDocument: 'after' })
      .lean();
    if (!updated) {
      throw new NotFoundException('Product not found');
    }
    const category = await this.categoryModel.findById(updated.categoryId).lean();
    return mapProductToDto(updated, category?.name);
  }

  async updateStock(id: string, stockQuantity: number): Promise<ProductDto> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid product id');
    }
    const updated = await this.productModel
      .findByIdAndUpdate(id, { $set: { stockQuantity } }, { returnDocument: 'after' })
      .lean();
    if (!updated) {
      throw new NotFoundException('Product not found');
    }
    const category = await this.categoryModel.findById(updated.categoryId).lean();
    return mapProductToDto(updated, category?.name);
  }

  async archive(id: string): Promise<{ archived: boolean; id: string }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid product id');
    }
    const updated = await this.productModel
      .findByIdAndUpdate(id, { $set: { isActive: false } }, { returnDocument: 'after' })
      .lean();
    if (!updated) {
      throw new NotFoundException('Product not found');
    }
    return { archived: true, id };
  }
}
