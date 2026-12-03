import { describe, expect, it } from 'vitest';
import { calculateCartTotals, getEffectivePriceCents } from './pricing';

describe('server-side pricing calculations', () => {
  it('applies valid discount prices and ignores invalid ones', () => {
    expect(getEffectivePriceCents(1000, 750)).toBe(750);
    expect(getEffectivePriceCents(1000, 1200)).toBe(1000);
    expect(getEffectivePriceCents(1000, null)).toBe(1000);
  });

  it('calculates subtotal, discounts, delivery fee, and grand total accurately', () => {
    const result = calculateCartTotals(
      [
        {
          product: {
            id: 'p1',
            sku: 'SKU-1',
            name: 'Organic Milk',
            boxColor: '#ffffff',
            priceCents: 1200,
            discountPriceCents: 1000,
            stockQuantity: 10,
            isActive: true,
          },
          quantity: 2,
        },
      ],
      500,
      5000,
    );

    expect(result.itemCount).toBe(2);
    expect(result.subtotalCents).toBe(2400);
    expect(result.discountCents).toBe(400);
    expect(result.deliveryChargeCents).toBe(500);
    expect(result.totalCents).toBe(2500);
    expect(result.hasUnavailableItems).toBe(false);
  });

  it('waives delivery fee when discounted subtotal meets threshold and flags low stock', () => {
    const result = calculateCartTotals(
      [
        {
          product: {
            id: 'p2',
            sku: 'SKU-2',
            name: 'Headphones',
            boxColor: '#3b82f6',
            priceCents: 6000,
            discountPriceCents: null,
            stockQuantity: 1,
            isActive: true,
          },
          quantity: 2,
        },
      ],
      500,
      5000,
    );

    expect(result.deliveryChargeCents).toBe(0);
    expect(result.totalCents).toBe(12000);
    expect(result.hasUnavailableItems).toBe(true);
    expect(result.items[0]?.isAvailable).toBe(false);
  });
});
