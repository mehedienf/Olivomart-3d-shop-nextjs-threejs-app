import 'reflect-metadata';
import path from 'node:path';
import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';
import type { ZoneId } from '@3dshop/shared';
import { UserSchema } from './modules/auth/schemas/user.schema';
import { CategorySchema } from './modules/categories/schemas/category.schema';
import { ProductSchema } from './modules/products/schemas/product.schema';
import { ShelfSceneSchema } from './modules/scene/schemas/shelf-scene.schema';

try {
  process.loadEnvFile?.(path.resolve(__dirname, '../.env'));
} catch {
  // .env is optional if MONGODB_URI is already set in environment
}

const MONGODB_URI =
  process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/olivomart';

const SEED_CATEGORIES: Array<{
  name: string;
  slug: string;
  zoneId: ZoneId;
  accentColor: string;
  description: string;
}> = [
  { name: 'Grocery & Fresh Pantry', slug: 'grocery', zoneId: 'grocery', accentColor: '#22c55e', description: 'Daily grains, pantry staples, and organic essentials.' },
  { name: 'Snacks & Beverages', slug: 'snacks-beverages', zoneId: 'snacks_beverages', accentColor: '#f97316', description: 'Crisps, cold drinks, coffee, and quick bites.' },
  { name: 'Electronics & Tech', slug: 'electronics', zoneId: 'electronics', accentColor: '#3b82f6', description: 'Headphones, chargers, smart accessories, and gadgets.' },
  { name: 'Household Products', slug: 'household', zoneId: 'household', accentColor: '#06b6d4', description: 'Cleaning supplies, laundry care, and home essentials.' },
  { name: 'Personal Care', slug: 'personal-care', zoneId: 'personal_care', accentColor: '#ec4899', description: 'Skincare, haircare, and daily hygiene.' },
  { name: 'Stationery & Office', slug: 'stationery', zoneId: 'stationery', accentColor: '#8b5cf6', description: 'Notebooks, pens, desk organizers, and art supplies.' },
  { name: 'Kitchen Accessories', slug: 'kitchen', zoneId: 'kitchen', accentColor: '#ef4444', description: 'Cookware, utensils, bottles, and storage containers.' },
  { name: 'Promotional Deals', slug: 'promotional', zoneId: 'promotional', accentColor: '#f59e0b', description: 'Limited-time bundles and featured supermarket offers.' },
];

const SEED_PRODUCTS: Array<{
  sku: string;
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  zoneId: ZoneId;
  priceCents: number;
  discountPriceCents?: number | null;
  boxColor: string;
  weightGrams: number;
  stockQuantity: number;
}> = [
  { sku: 'GRC-001', name: 'Basmati Rice 2kg', slug: 'basmati-rice-2kg', description: 'Long-grain aged aromatic basmati rice.', categorySlug: 'grocery', zoneId: 'grocery', priceCents: 650, discountPriceCents: 580, boxColor: '#4ade80', weightGrams: 2000, stockQuantity: 45 },
  { sku: 'GRC-002', name: 'Extra Virgin Olive Oil 500ml', slug: 'olive-oil-500ml', description: 'Cold-pressed Mediterranean olive oil.', categorySlug: 'grocery', zoneId: 'grocery', priceCents: 1290, discountPriceCents: null, boxColor: '#facc15', weightGrams: 500, stockQuantity: 30 },
  { sku: 'GRC-003', name: 'Organic Honey Jar 350g', slug: 'organic-honey-350g', description: 'Raw wildflower honey harvested sustainably.', categorySlug: 'grocery', zoneId: 'grocery', priceCents: 890, discountPriceCents: 790, boxColor: '#fb923c', weightGrams: 350, stockQuantity: 28 },
  { sku: 'SNK-001', name: 'Sea Salt Kettle Chips', slug: 'sea-salt-kettle-chips', description: 'Crunchy hand-cooked potato chips.', categorySlug: 'snacks-beverages', zoneId: 'snacks_beverages', priceCents: 320, discountPriceCents: null, boxColor: '#fb923c', weightGrams: 150, stockQuantity: 60 },
  { sku: 'SNK-002', name: 'Sparkling Citrus Soda (6-Pack)', slug: 'sparkling-citrus-soda-6pk', description: 'Refreshing naturally flavored citrus soda.', categorySlug: 'snacks-beverages', zoneId: 'snacks_beverages', priceCents: 540, discountPriceCents: 480, boxColor: '#38bdf8', weightGrams: 1980, stockQuantity: 40 },
  { sku: 'SNK-003', name: 'Arabica Cold Brew Coffee', slug: 'arabica-cold-brew', description: 'Smooth slow-steeped dark roast coffee.', categorySlug: 'snacks-beverages', zoneId: 'snacks_beverages', priceCents: 420, discountPriceCents: null, boxColor: '#a855f7', weightGrams: 330, stockQuantity: 35 },
  { sku: 'ELC-001', name: 'Wireless ANC Headphones', slug: 'wireless-anc-headphones', description: 'Over-ear Bluetooth 5.3 active noise cancelling headphones.', categorySlug: 'electronics', zoneId: 'electronics', priceCents: 7900, discountPriceCents: 6490, boxColor: '#60a5fa', weightGrams: 260, stockQuantity: 15 },
  { sku: 'ELC-002', name: '65W GaN Fast Charger', slug: '65w-gan-charger', description: 'Compact triple-port USB-C fast power adapter.', categorySlug: 'electronics', zoneId: 'electronics', priceCents: 3400, discountPriceCents: 2990, boxColor: '#1e293b', weightGrams: 120, stockQuantity: 25 },
  { sku: 'ELC-003', name: 'Portable Power Bank 10000mAh', slug: 'power-bank-10000', description: 'Slim USB-C PD battery pack for phones & tablets.', categorySlug: 'electronics', zoneId: 'electronics', priceCents: 2800, discountPriceCents: null, boxColor: '#38bdf8', weightGrams: 210, stockQuantity: 22 },
  { sku: 'HSH-001', name: 'Eco Laundry Detergent 2L', slug: 'eco-laundry-detergent-2l', description: 'Plant-based concentrated liquid detergent.', categorySlug: 'household', zoneId: 'household', priceCents: 1150, discountPriceCents: 990, boxColor: '#22d3ee', weightGrams: 2000, stockQuantity: 32 },
  { sku: 'HSH-002', name: 'Multi-Surface Citrus Cleaner', slug: 'citrus-surface-cleaner', description: 'Streak-free kitchen and glass spray cleaner.', categorySlug: 'household', zoneId: 'household', priceCents: 490, discountPriceCents: null, boxColor: '#818cf8', weightGrams: 750, stockQuantity: 50 },
  { sku: 'PRC-001', name: 'Aloe Vera Hydrating Face Wash', slug: 'aloe-face-wash', description: 'Gentle daily cleanser for all skin types.', categorySlug: 'personal-care', zoneId: 'personal_care', priceCents: 740, discountPriceCents: 650, boxColor: '#f472b6', weightGrams: 150, stockQuantity: 36 },
  { sku: 'PRC-002', name: 'Botanical Repair Shampoo', slug: 'botanical-shampoo', description: 'Sulfate-free nourishing shampoo with argan oil.', categorySlug: 'personal-care', zoneId: 'personal_care', priceCents: 920, discountPriceCents: null, boxColor: '#c084fc', weightGrams: 400, stockQuantity: 27 },
  { sku: 'STN-001', name: 'Hardcover Dotted Notebook A5', slug: 'dotted-notebook-a5', description: '120gsm ivory paper notebook with lay-flat binding.', categorySlug: 'stationery', zoneId: 'stationery', priceCents: 850, discountPriceCents: null, boxColor: '#a78bfa', weightGrams: 320, stockQuantity: 40 },
  { sku: 'STN-002', name: 'Gel Pen Studio Set (12 pcs)', slug: 'gel-pen-set-12', description: 'Quick-dry 0.5mm fine tip colorful gel pens.', categorySlug: 'stationery', zoneId: 'stationery', priceCents: 620, discountPriceCents: 520, boxColor: '#fbbf24', weightGrams: 140, stockQuantity: 55 },
  { sku: 'KTC-001', name: 'Non-Stick Frying Pan 28cm', slug: 'non-stick-pan-28cm', description: 'Forged aluminum skillet compatible with induction.', categorySlug: 'kitchen', zoneId: 'kitchen', priceCents: 3200, discountPriceCents: 2790, boxColor: '#f87171', weightGrams: 1100, stockQuantity: 18 },
  { sku: 'KTC-002', name: 'Insulated Steel Flask 750ml', slug: 'insulated-steel-flask', description: 'Double-wall vacuum bottle keeps drinks cold 24h.', categorySlug: 'kitchen', zoneId: 'kitchen', priceCents: 1650, discountPriceCents: null, boxColor: '#94a3b8', weightGrams: 380, stockQuantity: 30 },
  { sku: 'PRM-001', name: 'Weekend Snack & Drink Bundle', slug: 'weekend-snack-bundle', description: 'Value pack with chips, cold brew, and sparkling soda.', categorySlug: 'promotional', zoneId: 'promotional', priceCents: 1200, discountPriceCents: 890, boxColor: '#f59e0b', weightGrams: 1800, stockQuantity: 20 },
];

const SHELF_ZONE_MAP: Array<{ shelfId: string; zoneId: ZoneId; aisleCode: string }> = [
  { shelfId: 'shelf-grocery-1', zoneId: 'grocery', aisleCode: 'A1' },
  { shelfId: 'shelf-grocery-2', zoneId: 'grocery', aisleCode: 'A2' },
  { shelfId: 'shelf-snacks-1', zoneId: 'snacks_beverages', aisleCode: 'A3' },
  { shelfId: 'shelf-snacks-2', zoneId: 'snacks_beverages', aisleCode: 'A4' },
  { shelfId: 'shelf-electronics-1', zoneId: 'electronics', aisleCode: 'A5' },
  { shelfId: 'shelf-electronics-2', zoneId: 'electronics', aisleCode: 'A5-B' },
  { shelfId: 'shelf-household-1', zoneId: 'household', aisleCode: 'A6' },
  { shelfId: 'shelf-household-2', zoneId: 'household', aisleCode: 'A6-B' },
  { shelfId: 'shelf-personal-care-1', zoneId: 'personal_care', aisleCode: 'A7' },
  { shelfId: 'shelf-stationery-1', zoneId: 'stationery', aisleCode: 'A8' },
  { shelfId: 'shelf-kitchen-1', zoneId: 'kitchen', aisleCode: 'A9' },
];

async function seed() {
  const safeTarget = MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
  console.log(`Connecting to MongoDB at ${safeTarget}...`);
  await mongoose.connect(MONGODB_URI);

  const UserModel = mongoose.model('User', UserSchema);
  const CategoryModel = mongoose.model('Category', CategorySchema);
  const ProductModel = mongoose.model('Product', ProductSchema);
  const ShelfSceneModel = mongoose.model('ShelfScene', ShelfSceneSchema);

  // 1. Seed default Admin account
  const adminHash = await bcrypt.hash('admin1234', 10);
  await UserModel.updateOne(
    { email: 'admin@olivomart.local' },
    {
      $setOnInsert: {
        email: 'admin@olivomart.local',
        passwordHash: adminHash,
        name: 'OlivoMart Admin',
        role: 'ADMIN',
      },
    },
    { upsert: true },
  );

  // 2. Seed Categories
  const categoryIdBySlug = new Map<string, mongoose.Types.ObjectId>();
  for (const cat of SEED_CATEGORIES) {
    const doc = await CategoryModel.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, returnDocument: 'after' },
    );
    categoryIdBySlug.set(cat.slug, doc._id);
  }

  // 3. Seed Products
  const productsByZone = new Map<ZoneId, mongoose.Types.ObjectId[]>();
  for (const prod of SEED_PRODUCTS) {
    const categoryId = categoryIdBySlug.get(prod.categorySlug);
    if (!categoryId) continue;

    const doc = await ProductModel.findOneAndUpdate(
      { sku: prod.sku },
      {
        $set: {
          sku: prod.sku,
          name: prod.name,
          slug: prod.slug,
          description: prod.description,
          categoryId,
          zoneId: prod.zoneId,
          priceCents: prod.priceCents,
          discountPriceCents: prod.discountPriceCents ?? null,
          boxColor: prod.boxColor,
          weightGrams: prod.weightGrams,
          stockQuantity: prod.stockQuantity,
          isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after' },
    );

    const list = productsByZone.get(prod.zoneId) ?? [];
    list.push(doc._id);
    productsByZone.set(prod.zoneId, list);
  }

  // 4. Seed Shelf-to-Product Placements
  for (const shelf of SHELF_ZONE_MAP) {
    const zoneProductIds = productsByZone.get(shelf.zoneId) ?? [];
    if (zoneProductIds.length === 0) continue;

    const slots: Array<{
      slotIndex: number;
      tier: number;
      side: -1 | 1;
      productId: mongoose.Types.ObjectId;
    }> = [];

    let idx = 0;
    for (const side of [-1, 1] as const) {
      for (let tier = 0; tier < 3; tier++) {
        const productId = zoneProductIds[idx % zoneProductIds.length]!;
        slots.push({ slotIndex: idx, tier, side, productId });
        idx++;
      }
    }

    await ShelfSceneModel.findOneAndUpdate(
      { shelfId: shelf.shelfId },
      {
        $set: {
          shelfId: shelf.shelfId,
          zoneId: shelf.zoneId,
          aisleCode: shelf.aisleCode,
          slots,
        },
      },
      { upsert: true, returnDocument: 'after' },
    );
  }

  console.log(
    `Seed complete: ${SEED_CATEGORIES.length} categories, ${SEED_PRODUCTS.length} products, ${SHELF_ZONE_MAP.length} shelf scenes.`,
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
