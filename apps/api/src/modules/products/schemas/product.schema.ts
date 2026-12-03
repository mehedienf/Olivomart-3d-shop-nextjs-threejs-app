import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, type HydratedDocument } from 'mongoose';
import type { ZoneId } from '@3dshop/shared';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  sku: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Types.ObjectId;

  @Prop({
    required: true,
    index: true,
    enum: [
      'grocery',
      'snacks_beverages',
      'electronics',
      'household',
      'personal_care',
      'stationery',
      'kitchen',
      'promotional',
    ],
  })
  zoneId: ZoneId;

  @Prop({ required: true, min: 0 })
  priceCents: number;

  @Prop({ type: Number, default: null, min: 0 })
  discountPriceCents?: number | null;

  @Prop({ type: String, default: null })
  imageUrl?: string | null;

  @Prop({ type: String, default: null })
  modelUrl?: string | null;

  @Prop({ required: true, default: '#22c55e' })
  boxColor: string;

  @Prop({ type: Number, default: null, min: 0 })
  weightGrams?: number | null;

  @Prop({ required: true, default: 0, min: 0 })
  stockQuantity: number;

  @Prop({ required: true, default: true })
  isActive: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ name: 'text', description: 'text', sku: 'text' });
