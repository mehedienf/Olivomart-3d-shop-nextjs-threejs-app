import { create } from 'zustand';
import type {
  CartItemDto,
  CartSummaryDto,
  ProductDto,
  ShelfSceneDto,
  ZoneId,
} from '@3dshop/shared';
import { shopApi } from '@/lib/api';
import { FALLBACK_PRODUCTS } from '@/lib/fallbackCatalog';

export interface HoveredProductTarget {
  product: ProductDto;
  slotKey: string;
}

export interface HeldProductState {
  product: ProductDto;
  slotKey?: string;
}

export interface GrabbedProductAnimation {
  product: ProductDto;
  startedAt: number;
}

export interface CartVisualItem {
  productId: string;
  name: string;
  boxColor: string;
  zoneId?: ZoneId;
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
  heldProduct: HeldProductState | null;
  inspectedProduct: { product: ProductDto; slotKey?: string } | null;
  grabbedProduct: GrabbedProductAnimation | null;
  pickedSlotKeys: Record<string, boolean>;

  loadCatalogAndCart: () => Promise<void>;
  setHoveredProduct: (target: HoveredProductTarget | null) => void;
  pickProductToHand: (product: ProductDto, slotKey?: string) => void;
  putBackHeldProduct: () => void;
  putHeldProductInCart: () => Promise<boolean>;
  openProductModal: (product: ProductDto, slotKey?: string) => void;
  closeProductModal: () => void;
  setCartOpen: (open: boolean) => void;
  grabAndAddToCart: (product: ProductDto, quantity: number, slotKey?: string) => Promise<boolean>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeCartItem: (productId: string) => Promise<void>;
  clearGrabAnimation: () => void;
  clearFeedback: () => void;
}

function buildVisualItemsFromCart(
  cart: CartSummaryDto | null,
  allProducts: readonly ProductDto[],
): CartVisualItem[] {
  if (!cart) return [];
  const zoneById = new Map(allProducts.map((p) => [p.id, p.zoneId]));
  const visuals: CartVisualItem[] = [];
  for (const item of cart.items) {
    const count = Math.min(4, Math.max(1, item.quantity));
    const zoneId = zoneById.get(item.productId);
    for (let i = 0; i < count; i++) {
      visuals.push({
        productId: item.productId,
        name: item.name,
        boxColor: item.boxColor,
        zoneId,
      });
    }
  }
  return visuals.slice(0, 14);
}

function groupProductsByZone(products: readonly ProductDto[]): Partial<Record<ZoneId, ProductDto[]>> {
  const byZone: Partial<Record<ZoneId, ProductDto[]>> = {};
  for (const product of products) {
    const list = byZone[product.zoneId] ?? [];
    list.push(product);
    byZone[product.zoneId] = list;
  }
  return byZone;
}

function computeLocalCart(items: CartItemDto[]): CartSummaryDto {
  let itemCount = 0;
  let originalSubtotal = 0;
  let discountedSubtotal = 0;
  for (const item of items) {
    itemCount += item.quantity;
    originalSubtotal += item.originalPriceCents * item.quantity;
    discountedSubtotal += item.unitPriceCents * item.quantity;
  }
  const discountCents = Math.max(0, originalSubtotal - discountedSubtotal);
  const deliveryChargeCents =
    discountedSubtotal === 0 || discountedSubtotal >= 5000 ? 0 : 500;
  return {
    cartId: 'local-session-cart',
    items,
    itemCount,
    subtotalCents: originalSubtotal,
    discountCents,
    deliveryChargeCents,
    totalCents: discountedSubtotal + deliveryChargeCents,
    hasUnavailableItems: false,
  };
}

export const useShopStore = create<ShopState>((set, get) => ({
  isLoadingCatalog: false,
  apiOnline: false,
  catalogError: null,
  shelvesById: {},
  productsByZone: groupProductsByZone(FALLBACK_PRODUCTS),
  allProducts: [...FALLBACK_PRODUCTS],
  cart: computeLocalCart([]),
  cartVisualItems: [],
  isCartOpen: false,
  isAddingToCart: false,
  actionFeedback: null,
  hoveredProduct: null,
  heldProduct: null,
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

      set({
        isLoadingCatalog: false,
        apiOnline: true,
        shelvesById,
        productsByZone: groupProductsByZone(products),
        allProducts: products,
        cart,
        cartVisualItems: buildVisualItemsFromCart(cart, products),
      });
    } catch (err) {
      // Keep fallback catalog active so 3D picking works even if API server isn't started yet
      set({
        isLoadingCatalog: false,
        apiOnline: false,
        productsByZone: groupProductsByZone(FALLBACK_PRODUCTS),
        allProducts: [...FALLBACK_PRODUCTS],
        catalogError:
          err instanceof Error
            ? err.message
            : 'API offline — using local catalog preview',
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

  pickProductToHand: (product, slotKey) => {
    const prevHeld = get().heldProduct;
    const nextPicked = { ...get().pickedSlotKeys };
    // If already holding another product, return the previous one to its shelf slot
    if (prevHeld?.slotKey) {
      delete nextPicked[prevHeld.slotKey];
    }
    if (slotKey) {
      nextPicked[slotKey] = true;
    }

    set({
      heldProduct: { product, slotKey },
      pickedSlotKeys: nextPicked,
      hoveredProduct: null,
      actionFeedback: `Picked up ${product.name} — press F to place in Cart`,
    });
  },

  putBackHeldProduct: () => {
    const held = get().heldProduct;
    if (!held) return;
    const nextPicked = { ...get().pickedSlotKeys };
    if (held.slotKey) {
      delete nextPicked[held.slotKey];
    }
    set({
      heldProduct: null,
      pickedSlotKeys: nextPicked,
      actionFeedback: `Returned ${held.product.name} to shelf`,
    });
  },

  putHeldProductInCart: async () => {
    const held = get().heldProduct;
    if (!held) return false;
    return get().grabAndAddToCart(held.product, 1, held.slotKey);
  },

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
      let updatedCart: CartSummaryDto;
      if (get().apiOnline) {
        updatedCart = await shopApi.addCartItem(product.id, quantity);
      } else {
        const currentItems = [...(get().cart?.items ?? [])];
        const existingIdx = currentItems.findIndex((i) => i.productId === product.id);
        if (existingIdx >= 0) {
          const item = currentItems[existingIdx]!;
          const nextQty = item.quantity + quantity;
          currentItems[existingIdx] = {
            ...item,
            quantity: nextQty,
            lineTotalCents: item.unitPriceCents * nextQty,
          };
        } else {
          currentItems.push({
            productId: product.id,
            sku: product.sku,
            name: product.name,
            imageUrl: product.imageUrl ?? null,
            boxColor: product.boxColor,
            unitPriceCents: product.effectivePriceCents,
            originalPriceCents: product.priceCents,
            quantity,
            lineTotalCents: product.effectivePriceCents * quantity,
            stockQuantity: product.stockQuantity,
            isAvailable: true,
          });
        }
        updatedCart = computeLocalCart(currentItems);
      }

      const nextPicked = { ...get().pickedSlotKeys };
      if (slotKey) {
        nextPicked[slotKey] = true;
      }

      set({
        cart: updatedCart,
        cartVisualItems: buildVisualItemsFromCart(updatedCart, get().allProducts),
        isAddingToCart: false,
        inspectedProduct: null,
        heldProduct: null,
        pickedSlotKeys: nextPicked,
        grabbedProduct: { product, startedAt: Date.now() },
        actionFeedback: `Added ${quantity}× ${product.name} to Cart`,
      });

      setTimeout(() => {
        const current = get().grabbedProduct;
        if (current && Date.now() - current.startedAt >= 850) {
          set({ grabbedProduct: null });
        }
      }, 920);

      setTimeout(() => {
        set((s) =>
          s.actionFeedback === `Added ${quantity}× ${product.name} to Cart`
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
      if (get().apiOnline) {
        const updatedCart = await shopApi.updateCartItem(productId, quantity);
        set({
          cart: updatedCart,
          cartVisualItems: buildVisualItemsFromCart(updatedCart, get().allProducts),
        });
      } else {
        const nextItems = (get().cart?.items ?? [])
          .map((item) =>
            item.productId === productId
              ? {
                  ...item,
                  quantity,
                  lineTotalCents: item.unitPriceCents * quantity,
                }
              : item,
          )
          .filter((item) => item.quantity > 0);
        const updatedCart = computeLocalCart(nextItems);
        set({
          cart: updatedCart,
          cartVisualItems: buildVisualItemsFromCart(updatedCart, get().allProducts),
        });
      }
    } catch (err) {
      set({
        actionFeedback:
          err instanceof Error ? err.message : 'Could not update cart item',
      });
    }
  },

  removeCartItem: async (productId) => {
    try {
      if (get().apiOnline) {
        const updatedCart = await shopApi.removeCartItem(productId);
        set({
          cart: updatedCart,
          cartVisualItems: buildVisualItemsFromCart(updatedCart, get().allProducts),
        });
      } else {
        const nextItems = (get().cart?.items ?? []).filter(
          (item) => item.productId !== productId,
        );
        const updatedCart = computeLocalCart(nextItems);
        set({
          cart: updatedCart,
          cartVisualItems: buildVisualItemsFromCart(updatedCart, get().allProducts),
        });
      }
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
