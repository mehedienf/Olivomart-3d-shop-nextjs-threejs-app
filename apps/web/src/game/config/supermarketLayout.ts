import type { ZoneId } from '@3dshop/shared';

export interface ShelfPlacement {
  id: string;
  zoneId: ZoneId;
  aisleCode: string;
  position: [number, number, number];
  rotationY: number;
  length: number;
  width: number;
  height: number;
  accentColor: string;
  productPalette: [string, string, string];
}

export interface PromoDisplayPlacement {
  id: string;
  title: string;
  position: [number, number, number];
  radius: number;
  accentColor: string;
}

export interface CheckoutLanePlacement {
  id: string;
  laneNumber: number;
  position: [number, number, number];
  hasCashier: boolean;
}

export const STORE_DIMENSIONS = {
  width: 44,
  depth: 48,
  wallHeight: 7,
  halfWidth: 22,
  halfDepth: 24,
  entranceOpeningHalfWidth: 3.2,
  entranceDoorHeight: 3.4,
  playerSpawn: [0, 0.05, 34.0] as [number, number, number],
};

/**
 * Modular shelf layout aligned with the 8+ supermarket zones in @3dshop/shared.
 * Wide 4m+ walkways ensure smooth third-person camera navigation.
 */
export const SHELF_PLACEMENTS: readonly ShelfPlacement[] = [
  // Grocery (X: -20 to -10, Z: -12 to 6)
  {
    id: 'shelf-grocery-1',
    zoneId: 'grocery',
    aisleCode: 'A1',
    position: [-16.5, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.5,
    accentColor: '#22c55e',
    productPalette: ['#4ade80', '#facc15', '#fb923c'],
  },
  {
    id: 'shelf-grocery-2',
    zoneId: 'grocery',
    aisleCode: 'A2',
    position: [-11.8, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.5,
    accentColor: '#16a34a',
    productPalette: ['#86efac', '#fde047', '#f87171'],
  },

  // Snacks & Beverages (X: -10 to 0, Z: -12 to 6)
  {
    id: 'shelf-snacks-1',
    zoneId: 'snacks_beverages',
    aisleCode: 'A3',
    position: [-6.8, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.5,
    accentColor: '#f97316',
    productPalette: ['#fb923c', '#38bdf8', '#f43f5e'],
  },
  {
    id: 'shelf-snacks-2',
    zoneId: 'snacks_beverages',
    aisleCode: 'A4',
    position: [-2.0, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.5,
    accentColor: '#ea580c',
    productPalette: ['#fdba74', '#60a5fa', '#a855f7'],
  },

  // Electronics (X: 0 to 10, Z: -12 to 6)
  {
    id: 'shelf-electronics-1',
    zoneId: 'electronics',
    aisleCode: 'A5',
    position: [3.2, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.4,
    accentColor: '#3b82f6',
    productPalette: ['#60a5fa', '#1e293b', '#e2e8f0'],
  },
  {
    id: 'shelf-electronics-2',
    zoneId: 'electronics',
    aisleCode: 'A5-B',
    position: [8.0, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.4,
    accentColor: '#2563eb',
    productPalette: ['#93c5fd', '#334155', '#38bdf8'],
  },

  // Household Products (X: 10 to 20, Z: -12 to 6)
  {
    id: 'shelf-household-1',
    zoneId: 'household',
    aisleCode: 'A6',
    position: [13.2, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.5,
    accentColor: '#06b6d4',
    productPalette: ['#22d3ee', '#f8fafc', '#818cf8'],
  },
  {
    id: 'shelf-household-2',
    zoneId: 'household',
    aisleCode: 'A6-B',
    position: [17.8, 0, -2.5],
    rotationY: 0,
    length: 11,
    width: 1.5,
    height: 2.5,
    accentColor: '#0891b2',
    productPalette: ['#67e8f9', '#cbd5e1', '#2dd4bf'],
  },

  // Back Row: Personal Care (X: -20 to -7, Z: -22 to -12)
  {
    id: 'shelf-personal-care-1',
    zoneId: 'personal_care',
    aisleCode: 'A7',
    position: [-14.2, 0, -17.5],
    rotationY: Math.PI / 2,
    length: 9,
    width: 1.5,
    height: 2.4,
    accentColor: '#ec4899',
    productPalette: ['#f472b6', '#fbcfe8', '#c084fc'],
  },

  // Back Row: Stationery (X: -7 to 7, Z: -22 to -12)
  {
    id: 'shelf-stationery-1',
    zoneId: 'stationery',
    aisleCode: 'A8',
    position: [0, 0, -17.5],
    rotationY: Math.PI / 2,
    length: 9,
    width: 1.5,
    height: 2.4,
    accentColor: '#8b5cf6',
    productPalette: ['#a78bfa', '#fbbf24', '#34d399'],
  },

  // Back Row: Kitchen Accessories (X: 7 to 20, Z: -22 to -12)
  {
    id: 'shelf-kitchen-1',
    zoneId: 'kitchen',
    aisleCode: 'A9',
    position: [14.2, 0, -17.5],
    rotationY: Math.PI / 2,
    length: 9,
    width: 1.5,
    height: 2.4,
    accentColor: '#ef4444',
    productPalette: ['#f87171', '#94a3b8', '#fb923c'],
  },

  // === LEFT WALL PERIMETER SHELVES (eliminates left-side empty gap) ===
  {
    id: 'wall-shelf-left-front',
    zoneId: 'promotional',
    aisleCode: 'W1',
    position: [-20.9, 0, 12.5],
    rotationY: 0,
    length: 11,
    width: 1.1,
    height: 2.6,
    accentColor: '#f59e0b',
    productPalette: ['#fbbf24', '#fb923c', '#4ade80'],
  },
  {
    id: 'wall-shelf-left-mid',
    zoneId: 'grocery',
    aisleCode: 'W2',
    position: [-20.9, 0, -2.5],
    rotationY: 0,
    length: 13,
    width: 1.1,
    height: 2.6,
    accentColor: '#22c55e',
    productPalette: ['#4ade80', '#86efac', '#facc15'],
  },
  {
    id: 'wall-shelf-left-back',
    zoneId: 'personal_care',
    aisleCode: 'W3',
    position: [-20.9, 0, -16.2],
    rotationY: 0,
    length: 10,
    width: 1.1,
    height: 2.6,
    accentColor: '#ec4899',
    productPalette: ['#f472b6', '#fbcfe8', '#c084fc'],
  },

  // === RIGHT WALL PERIMETER SHELVES (eliminates right-side empty gap) ===
  {
    id: 'wall-shelf-right-front',
    zoneId: 'checkout',
    aisleCode: 'E1',
    position: [20.9, 0, 11.2],
    rotationY: 0,
    length: 9.5,
    width: 1.1,
    height: 2.6,
    accentColor: '#14b8a6',
    productPalette: ['#2dd4bf', '#38bdf8', '#fbbf24'],
  },
  {
    id: 'wall-shelf-right-mid',
    zoneId: 'household',
    aisleCode: 'E2',
    position: [20.9, 0, -2.5],
    rotationY: 0,
    length: 13,
    width: 1.1,
    height: 2.6,
    accentColor: '#06b6d4',
    productPalette: ['#22d3ee', '#67e8f9', '#818cf8'],
  },
  {
    id: 'wall-shelf-right-back',
    zoneId: 'kitchen',
    aisleCode: 'E3',
    position: [20.9, 0, -16.2],
    rotationY: 0,
    length: 10,
    width: 1.1,
    height: 2.6,
    accentColor: '#ef4444',
    productPalette: ['#f87171', '#fb923c', '#94a3b8'],
  },

  // === BACK WALL PERIMETER SHELVES ===
  {
    id: 'wall-shelf-back-left',
    zoneId: 'personal_care',
    aisleCode: 'B1',
    position: [-13.5, 0, -22.9],
    rotationY: Math.PI / 2,
    length: 11,
    width: 1.1,
    height: 2.6,
    accentColor: '#ec4899',
    productPalette: ['#f472b6', '#c084fc', '#fbcfe8'],
  },
  {
    id: 'wall-shelf-back-center',
    zoneId: 'stationery',
    aisleCode: 'B2',
    position: [0, 0, -22.9],
    rotationY: Math.PI / 2,
    length: 11,
    width: 1.1,
    height: 2.6,
    accentColor: '#8b5cf6',
    productPalette: ['#a78bfa', '#fbbf24', '#34d399'],
  },
  {
    id: 'wall-shelf-back-right',
    zoneId: 'kitchen',
    aisleCode: 'B3',
    position: [13.5, 0, -22.9],
    rotationY: Math.PI / 2,
    length: 11,
    width: 1.1,
    height: 2.6,
    accentColor: '#ef4444',
    productPalette: ['#f87171', '#94a3b8', '#fb923c'],
  },
];

export const PROMO_DISPLAYS: readonly PromoDisplayPlacement[] = [
  {
    id: 'promo-island-far-west',
    title: 'FRESH PICKS',
    position: [-13.8, 0, 12.2],
    radius: 1.75,
    accentColor: '#22c55e',
  },
  {
    id: 'promo-island-west',
    title: 'HOT DEALS',
    position: [-5.2, 0, 10.5],
    radius: 1.8,
    accentColor: '#f59e0b',
  },
  {
    id: 'promo-island-east',
    title: 'NEW ARRIVALS',
    position: [2.8, 0, 10.5],
    radius: 1.8,
    accentColor: '#ec4899',
  },
];

export const CHECKOUT_LANES: readonly CheckoutLanePlacement[] = [
  { id: 'checkout-1', laneNumber: 1, position: [7.8, 0, 19.4], hasCashier: true },
  { id: 'checkout-2', laneNumber: 2, position: [11.8, 0, 19.4], hasCashier: false },
  { id: 'checkout-3', laneNumber: 3, position: [15.8, 0, 19.4], hasCashier: false },
];

export interface OverheadSignConfig {
  id: string;
  label: string;
  sublabel: string;
  position: [number, number, number];
  color: string;
}

export const OVERHEAD_SIGNS: readonly OverheadSignConfig[] = [
  { id: 'sign-grocery', label: 'GROCERY', sublabel: 'Aisles 1–2', position: [-14.2, 4.9, 4.2], color: '#22c55e' },
  { id: 'sign-snacks', label: 'SNACKS & DRINKS', sublabel: 'Aisles 3–4', position: [-4.4, 4.9, 4.2], color: '#f97316' },
  { id: 'sign-electronics', label: 'ELECTRONICS', sublabel: 'Aisle 5', position: [5.6, 4.9, 4.2], color: '#3b82f6' },
  { id: 'sign-household', label: 'HOUSEHOLD', sublabel: 'Aisle 6', position: [15.5, 4.9, 4.2], color: '#06b6d4' },
  { id: 'sign-personal', label: 'PERSONAL CARE', sublabel: 'Aisle 7', position: [-14.2, 4.9, -14.0], color: '#ec4899' },
  { id: 'sign-stationery', label: 'STATIONERY', sublabel: 'Aisle 8', position: [0, 4.9, -14.0], color: '#8b5cf6' },
  { id: 'sign-kitchen', label: 'KITCHENWARE', sublabel: 'Aisle 9', position: [14.2, 4.9, -14.0], color: '#ef4444' },
  { id: 'sign-checkout', label: 'CASHIER & CHECKOUT', sublabel: 'Lanes 1–3', position: [11.8, 4.9, 16.2], color: '#14b8a6' },
];
