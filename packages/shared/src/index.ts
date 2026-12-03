export type CameraMode = 'third_person' | 'first_person';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type CharacterGender = 'male' | 'female';

export type UserRole = 'CUSTOMER' | 'ADMIN';

export type PaymentMethod = 'COD' | 'SSLCOMMERZ' | 'BKASH';

export type PaymentStatus = 'PENDING' | 'VERIFIED' | 'FAILED' | 'REFUNDED';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type ZoneId =
  | 'entrance'
  | 'grocery'
  | 'snacks_beverages'
  | 'electronics'
  | 'household'
  | 'personal_care'
  | 'stationery'
  | 'kitchen'
  | 'promotional'
  | 'checkout';

export interface SupermarketZoneMeta {
  id: ZoneId;
  name: string;
  aisleLabel: string;
  accentColor: string;
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
}

export const SUPERMARKET_ZONES: readonly SupermarketZoneMeta[] = [
  {
    id: 'entrance',
    name: 'Main Entrance & Lobby',
    aisleLabel: 'Entrance',
    accentColor: '#10b981',
    bounds: { minX: -12, maxX: 12, minZ: 14, maxZ: 24 },
  },
  {
    id: 'promotional',
    name: 'Promotional Island',
    aisleLabel: 'Promo',
    accentColor: '#f59e0b',
    bounds: { minX: -10, maxX: 10, minZ: 7, maxZ: 14 },
  },
  {
    id: 'grocery',
    name: 'Grocery & Fresh Pantry',
    aisleLabel: 'Aisle 1–2',
    accentColor: '#22c55e',
    bounds: { minX: -20, maxX: -10, minZ: -12, maxZ: 6 },
  },
  {
    id: 'snacks_beverages',
    name: 'Snacks & Beverages',
    aisleLabel: 'Aisle 3–4',
    accentColor: '#f97316',
    bounds: { minX: -10, maxX: 0, minZ: -12, maxZ: 6 },
  },
  {
    id: 'electronics',
    name: 'Electronics & Tech',
    aisleLabel: 'Aisle 5',
    accentColor: '#3b82f6',
    bounds: { minX: 0, maxX: 10, minZ: -12, maxZ: 6 },
  },
  {
    id: 'household',
    name: 'Household Products',
    aisleLabel: 'Aisle 6',
    accentColor: '#06b6d4',
    bounds: { minX: 10, maxX: 20, minZ: -12, maxZ: 6 },
  },
  {
    id: 'personal_care',
    name: 'Personal Care',
    aisleLabel: 'Aisle 7',
    accentColor: '#ec4899',
    bounds: { minX: -20, maxX: -7, minZ: -22, maxZ: -12 },
  },
  {
    id: 'stationery',
    name: 'Stationery & Office',
    aisleLabel: 'Aisle 8',
    accentColor: '#8b5cf6',
    bounds: { minX: -7, maxX: 7, minZ: -22, maxZ: -12 },
  },
  {
    id: 'kitchen',
    name: 'Kitchen Accessories',
    aisleLabel: 'Aisle 9',
    accentColor: '#ef4444',
    bounds: { minX: 7, maxX: 20, minZ: -22, maxZ: -12 },
  },
  {
    id: 'checkout',
    name: 'Cashier & Checkout',
    aisleLabel: 'Checkout',
    accentColor: '#14b8a6',
    bounds: { minX: 10, maxX: 22, minZ: 12, maxZ: 22 },
  },
] as const;

export function detectSupermarketZone(x: number, z: number): SupermarketZoneMeta | null {
  for (const zone of SUPERMARKET_ZONES) {
    const { minX, maxX, minZ, maxZ } = zone.bounds;
    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return zone;
    }
  }
  return null;
}

// ---------- Shared E-Commerce API Contracts ----------

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  zoneId: ZoneId;
  accentColor: string;
  description?: string;
}

export interface ProductDto {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  zoneId: ZoneId;
  priceCents: number;
  discountPriceCents?: number | null;
  effectivePriceCents: number;
  imageUrl?: string | null;
  modelUrl?: string | null;
  boxColor: string;
  weightGrams?: number | null;
  stockQuantity: number;
  isAvailable: boolean;
  isActive: boolean;
}

export interface ShelfProductSlotDto {
  slotIndex: number;
  tier: number;
  side: -1 | 1;
  productId: string;
  product?: ProductDto;
}

export interface ShelfSceneDto {
  shelfId: string;
  zoneId: ZoneId;
  aisleCode: string;
  slots: ShelfProductSlotDto[];
}

export interface CartItemDto {
  productId: string;
  sku: string;
  name: string;
  imageUrl?: string | null;
  boxColor: string;
  unitPriceCents: number;
  originalPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  stockQuantity: number;
  isAvailable: boolean;
}

export interface CartSummaryDto {
  cartId: string;
  items: CartItemDto[];
  itemCount: number;
  subtotalCents: number;
  discountCents: number;
  deliveryChargeCents: number;
  totalCents: number;
  hasUnavailableItems: boolean;
}

export interface ShippingInfoDto {
  recipientName: string;
  phone: string;
  address: string;
  instructions?: string;
}

export interface OrderItemSnapshotDto {
  productId: string;
  skuSnapshot: string;
  productNameSnapshot: string;
  unitPriceCentsSnapshot: number;
  quantity: number;
  lineTotalCents: number;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  items: OrderItemSnapshotDto[];
  subtotalCents: number;
  discountCents: number;
  deliveryChargeCents: number;
  totalCents: number;
  shipping: ShippingInfoDto;
  createdAt: string;
}
