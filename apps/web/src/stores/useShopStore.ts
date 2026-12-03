import { create } from 'zustand';
import type {
  CartSummaryDto,
  ProductDto,
  ShelfSceneDto,
  ZoneId,
} from '@3dshop/shared';
import { shopApi } from '@/lib/api';

export interface HoveredProductTarget {
  product: ProductDto;
  slotKey: string;
}

export interface GrabbedProductAnimation {
  product: ProductDto;
  startedAt: number;
}

export interface CartVisualItem {
  productId: string;
  name: string;
  boxColor: string;
}

export interface ShopState {
  isLoadingCatalog: boolean;
  apiOnline: boolean;
  catalogError: string | null;
  shelvesById: Record<string, ShelfSceneDto>;
  productsByZone: Partial<Record<ZoneId, ProductDto[]>>;
  allProducts: ProductDto[];
  cart: CartSummaryDto | null;
  cartVisualItems: CartVisualItem[];
  isCartOpen: boolean;
  isAddingToCart: boolean;
  actionFeedback: string | null;
  hoveredProduct: HoveredProductTarget | null;
  inspectedProduct: { product: ProductDto; slotKey?: string } | null;
  grabbedProduct: GrabbedProductAnimation | null;
  pickedSlotKeys: Record<string, boolean>;

  loadCatalogAndCart: () => Promise<void>;
  setHoveredProduct: (target: HoveredProductTarget | null) => void;
  openProductModal: (product: ProductDto, slotKey?: string) => void;
  closeProductModal: () => void;
  setCartOpen: (open: boolean) => void;
  grabAndAddToCart: (product: ProductDto, quantity: number, slotKey?: string) => Promise<boolean>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeCartItem: (productId: string) => Promise<void>;
  clearGrabAnimation: () => void;
  clearFeedback: () => void;
}

function buildVisualItemsFromCart(cart: CartSummaryDto | null): CartVisualItem[] {
  if (!cart) return [];
  const visuals: CartVisualItem[] = [];
  for (const item of cart.items) {
    // Cap visual duplicates per product at 4 so cart stays neat and lightweight
    const count = Math.min(4, Math.max(1, item.quantity));
    for (let i = 0; i < count; i++) {
      visuals.push({
        productId: item.productId,
        name: item.name,
        boxColor: item.boxColor,
      });
    }
  }
  return visuals.slice(0, 14);
}

export const useShopStore = create<ShopState>((set, get) => ({
  isLoadingCatalog: false,
  apiOnline: false,
  catalogError: null,
  shelvesById: {},
  productsByZone: {},
  allProducts: [],
  cart: null,
  cartVisualItems: [],
  isCartOpen: false,
  isAddingToCart: false,
  actionFeedback: null,
  hoveredProduct: null,
  inspectedProduct: null,
  grabbedProduct: null,
  pickedSlotKeys: {},

  loadCatalogAndCart: async () => {
    set({ isLoadingCatalog: true, catalogError: null });
    try {
      const [sceneShelves, products, cart] = await Promise.all([
        shopApi.getScene(),
        shopApi.getProducts(),
        shopApi.getCart(),
      ]);

      const shelvesById: Record<string, ShelfSceneDto> = {};
      for (const shelf of sceneShelves) {
        shelvesById[shelf.shelfId] = shelf;
      }

      const productsByZone: Partial<Record<ZoneId, ProductDto[]>> = {};
      for (const product of products) {
        const list = productsByZone[product.zoneId] ?? [];
        list.push(product);
        productsByZone[product.zoneId] = list;
      }

      set({
        isLoadingCatalog: false,
        apiOnline: true,
        shelvesById,
        productsByZone,
        allProducts: products,
        cart,
        cartVisualItems: buildVisualItemsFromCart(cart),
      });
    } catch (err) {
      set({
        isLoadingCatalog: false,
        apiOnline: false,
        catalogError:
          err instanceof Error
            ? err.message
            : 'Could not reach OlivoMart API (start backend with pnpm dev:api)',
      });
    }
  },

  setHoveredProduct: (hoveredProduct) =>
    set((state) => {
      if (state.hoveredProduct?.slotKey === hoveredProduct?.slotKey) {
        return state;
      }
      return { hoveredProduct };
    }),

  openProductModal: (product, slotKey) => {
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    set({ inspectedProduct: { product, slotKey } });
  },

  closeProductModal: () => set({ inspectedProduct: null }),

  setCartOpen: (isCartOpen) => {
    if (isCartOpen && typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    set({ isCartOpen });
  },

  grabAndAddToCart: async (product, quantity, slotKey) => {
    if (get().isAddingToCart) return false;
    set({ isAddingToCart: true, actionFeedback: null });

    try {
      const updatedCart = await shopApi.addCartItem(product.id, quantity);
      const nextPicked = { ...get().pickedSlotKeys };
      if (slotKey) {
        nextPicked[slotKey] = true;
      }

      set({
        cart: updatedCart,
        cartVisualItems: buildVisualItemsFromCart(updatedCart),
        isAddingToCart: false,
        inspectedProduct: null,
        pickedSlotKeys: nextPicked,
        grabbedProduct: { product, startedAt: Date.now() },
        actionFeedback: `Grabbed ${quantity}× ${product.name}`,
      });

      // Clear grab hand animation after 950ms
      setTimeout(() => {
        const current = get().grabbedProduct;
        if (current && Date.now() - current.startedAt >= 900) {
          set({ grabbedProduct: null });
        }
      }, 960);

      setTimeout(() => {
        set((s) =>
          s.actionFeedback === `Grabbed ${quantity}× ${product.name}`
            ? { actionFeedback: null }
            : s,
        );
      }, 2600);

      return true;
    } catch (err) {
      set({
        isAddingToCart: false,
        actionFeedback:
          err instanceof Error ? err.message : 'Failed to add product to cart',
      });
      return false;
    }
  },

  updateCartQuantity: async (productId, quantity) => {
    try {
      const updatedCart = await shopApi.updateCartItem(productId, quantity);
      set({
        cart: updatedCart,
        cartVisualItems: buildVisualItemsFromCart(updatedCart),
      });
    } catch (err) {
      set({
        actionFeedback:
          err instanceof Error ? err.message : 'Could not update cart item',
      });
    }
  },

  removeCartItem: async (productId) => {
    try {
      const updatedCart = await shopApi.removeCartItem(productId);
      set({
        cart: updatedCart,
        cartVisualItems: buildVisualItemsFromCart(updatedCart),
      });
    } catch (err) {
      set({
        actionFeedback:
          err instanceof Error ? err.message : 'Could not remove cart item',
      });
    }
  },

  clearGrabAnimation: () => set({ grabbedProduct: null }),
  clearFeedback: () => set({ actionFeedback: null }),
}));
