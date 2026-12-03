import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import type { ZoneId } from '@3dshop/shared';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({
    required: true,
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

  @Prop({ required: true, default: '#10b981' })
  accentColor: string;

  @Prop({ trim: true })
  description?: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
