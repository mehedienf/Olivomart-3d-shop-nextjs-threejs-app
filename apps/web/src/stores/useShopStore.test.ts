import { beforeEach, describe, expect, it } from 'vitest';
import { getRemainingStock, isShopOverlayOpen, useShopStore } from './useShopStore';

const order = {
  recipientName: 'Test User',
  phone: '01700000000',
  address: '12 Test Road',
  paymentMethod: 'COD' as const,
};

describe('useShopStore checkout', () => {
  beforeEach(() => {
    useShopStore.setState({
      apiOnline: false,
      isCheckoutOpen: false,
      isShopViewOpen: false,
      isCartOpen: false,
      inspectedProduct: null,
      isPlacingOrder: false,
      checkoutError: null,
      lastOrder: null,
    });
  });

  it('reports any open overlay so 3D input is suspended', () => {
    const s = useShopStore.getState();
    expect(isShopOverlayOpen(s)).toBe(false);
    expect(isShopOverlayOpen({ ...s, isCheckoutOpen: true })).toBe(true);
    expect(isShopOverlayOpen({ ...s, isShopViewOpen: true })).toBe(true);
  });

  it('openCheckout closes the cart and clears stale state', () => {
    useShopStore.setState({ isCartOpen: true, checkoutError: 'old' });
    useShopStore.getState().openCheckout();
    const s = useShopStore.getState();
    expect(s.isCheckoutOpen).toBe(true);
    expect(s.isCartOpen).toBe(false);
    expect(s.checkoutError).toBeNull();
  });

  it('refuses to place an order while the API is offline', async () => {
    const ok = await useShopStore.getState().placeOrder(order);
    expect(ok).toBe(false);
    expect(useShopStore.getState().checkoutError).toMatch(/offline/i);
  });

  it('refuses to place an order with an empty cart', async () => {
    useShopStore.setState({ apiOnline: true });
    const ok = await useShopStore.getState().placeOrder(order);
    expect(ok).toBe(false);
    expect(useShopStore.getState().checkoutError).toMatch(/empty/i);
  });
});

describe('getRemainingStock', () => {
  const product = { id: 'p1', stockQuantity: 5, isAvailable: true };
  const cartWith = (quantity: number) =>
    ({ items: [{ productId: 'p1', quantity }] }) as Parameters<typeof getRemainingStock>[0];

  it('subtracts what is in the cart from the shelf stock', () => {
    expect(getRemainingStock(null, product)).toBe(5);
    expect(getRemainingStock(cartWith(2), product)).toBe(3);
  });

  it('never goes below zero and treats unavailable products as sold out', () => {
    expect(getRemainingStock(cartWith(9), product)).toBe(0);
    expect(getRemainingStock(null, { ...product, isAvailable: false })).toBe(0);
  });
});
