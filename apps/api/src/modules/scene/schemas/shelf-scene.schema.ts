import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, type HydratedDocument } from 'mongoose';
import type { ZoneId } from '@3dshop/shared';

export type ShelfSceneDocument = HydratedDocument<ShelfScene>;

@Schema({ _id: false })
export class ShelfSlot {
  @Prop({ required: true, min: 0 })
  slotIndex: number;

  @Prop({ required: true, min: 0, max: 3 })
  tier: number;

  @Prop({ required: true, enum: [-1, 1] })
  side: -1 | 1;

  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;
}

const ShelfSlotSchema = SchemaFactory.createForClass(ShelfSlot);

@Schema({ timestamps: true })
export class ShelfScene {
  @Prop({ required: true, unique: true, trim: true })
  shelfId: string;

  @Prop({ required: true })
  zoneId: ZoneId;

  @Prop({ required: true, trim: true })
  aisleCode: string;

  @Prop({ type: [ShelfSlotSchema], default: [] })
  slots: ShelfSlot[];
}

export const ShelfSceneSchema = SchemaFactory.createForClass(ShelfScene);
