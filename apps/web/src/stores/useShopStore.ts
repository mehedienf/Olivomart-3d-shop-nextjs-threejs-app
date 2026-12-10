import { create } from 'zustand';
import type {
  CartItemDto,
  CartSummaryDto,
  OrderDto,
  ProductDto,
  ShelfSceneDto,
  ZoneId,
} from '@3dshop/shared';
import { shopApi, type PlaceOrderInput } from '@/lib/api';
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

/** True while any full-screen shop overlay is open (3D input should be suspended). */
export function isShopOverlayOpen(
  s: Pick<
    ShopState,
    'inspectedProduct' | 'isCartOpen' | 'isCheckoutOpen' | 'isShopViewOpen'
  >,
): boolean {
  return Boolean(
    s.inspectedProduct || s.isCartOpen || s.isCheckoutOpen || s.isShopViewOpen,
  );
}

/** Units of a product still on the shelf = stock minus what is already in the cart. */
export function getRemainingStock(
  cart: Pick<CartSummaryDto, 'items'> | null,
  product: Pick<ProductDto, 'id' | 'stockQuantity' | 'isAvailable'>,
): number {
  if (!product.isAvailable) return 0;
  const inCart = cart?.items.find((i) => i.productId === product.id)?.quantity ?? 0;
  return Math.max(0, product.stockQuantity - inCart);
}

function releasePointerLock() {
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    document.exitPointerLock?.();
  }
}

let pendingOrderKey: string | null = null;

/** Same key is reused across retries of one checkout attempt so a double-submit can't create two orders. */
function getOrderIdempotencyKey(): string {
  pendingOrderKey ??= `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  return pendingOrderKey;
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
  isCheckoutOpen: boolean;
  isShopViewOpen: boolean;
  isPlacingOrder: boolean;
  checkoutError: string | null;
  lastOrder: OrderDto | null;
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
  openCheckout: () => void;
  closeCheckout: () => void;
  setShopViewOpen: (open: boolean) => void;
  placeOrder: (input: Omit<PlaceOrderInput, 'idempotencyKey'>) => Promise<boolean>;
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
  isCheckoutOpen: false,
  isShopViewOpen: false,
  isPlacingOrder: false,
  checkoutError: null,
  lastOrder: null,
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
    // Shelves keep their stock on display: the held item is a copy, nothing leaves the shelf.
    set({
      heldProduct: { product, slotKey },
      hoveredProduct: null,
      actionFeedback: `Picked up ${product.name} — press F to place in Cart`,
    });
  },

  putBackHeldProduct: () => {
    const held = get().heldProduct;
    if (!held) return;
    set({
      heldProduct: null,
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
    if (isCartOpen) releasePointerLock();
    set({ isCartOpen });
  },

  openCheckout: () => {
    releasePointerLock();
    set({
      isCheckoutOpen: true,
      isCartOpen: false,
      isShopViewOpen: false,
      checkoutError: null,
      lastOrder: null,
    });
  },

  closeCheckout: () => set({ isCheckoutOpen: false, checkoutError: null, lastOrder: null }),

  setShopViewOpen: (isShopViewOpen) => {
    if (isShopViewOpen) releasePointerLock();
    set({ isShopViewOpen });
  },

  placeOrder: async (input) => {
    const state = get();
    if (state.isPlacingOrder) return false;
    if (!state.apiOnline) {
      set({
        checkoutError:
          'The store API is offline. Start it with "pnpm dev:api" and reload to place a real order.',
      });
      return false;
    }
    if (!state.cart || state.cart.items.length === 0) {
      set({ checkoutError: 'Your cart is empty.' });
      return false;
    }

    set({ isPlacingOrder: true, checkoutError: null });
    try {
      const order = await shopApi.createOrder({
        ...input,
        idempotencyKey: getOrderIdempotencyKey(),
      });
      pendingOrderKey = null;
      const [cart, products] = await Promise.all([
        shopApi.getCart(),
        shopApi.getProducts().catch(() => null),
      ]);
      const allProducts = products ?? get().allProducts;
      set({
        isPlacingOrder: false,
        lastOrder: order,
        cart,
        allProducts,
        productsByZone: groupProductsByZone(allProducts),
        cartVisualItems: buildVisualItemsFromCart(cart, allProducts),
        pickedSlotKeys: {},
        heldProduct: null,
      });
      return true;
    } catch (err) {
      set({
        isPlacingOrder: false,
        checkoutError:
          err instanceof Error ? err.message : 'Could not place your order',
      });
      return false;
    }
  },

  grabAndAddToCart: async (product, quantity) => {
    if (get().isAddingToCart) return false;
    const remaining = getRemainingStock(get().cart, product);
    if (remaining <= 0 || quantity > remaining) {
      set({
        actionFeedback:
          remaining <= 0
            ? `${product.name} is out of stock`
            : `Only ${remaining} of ${product.name} left`,
      });
      return false;
    }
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

      set({
        cart: updatedCart,
        cartVisualItems: buildVisualItemsFromCart(updatedCart, get().allProducts),
        isAddingToCart: false,
        inspectedProduct: null,
        heldProduct: null,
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
