import type { CartItemDto } from '@3dshop/shared';

export interface PricedProductInput {
  id: string;
  sku: string;
  name: string;
  imageUrl?: string | null;
  boxColor: string;
  priceCents: number;
  discountPriceCents?: number | null;
  stockQuantity: number;
  isActive: boolean;
}

export interface CartCalculationResult {
  items: CartItemDto[];
  itemCount: number;
  subtotalCents: number;
  discountCents: number;
  deliveryChargeCents: number;
  totalCents: number;
  hasUnavailableItems: boolean;
}

export function getEffectivePriceCents(
  priceCents: number,
  discountPriceCents?: number | null,
): number {
  if (
    typeof discountPriceCents === 'number' &&
    discountPriceCents >= 0 &&
    discountPriceCents < priceCents
  ) {
    return discountPriceCents;
  }
  return priceCents;
}

/**
 * Authoritative server-side cart pricing calculator.
 * Never relies on client-provided prices or totals.
 */
export function calculateCartTotals(
  entries: Array<{ product: PricedProductInput; quantity: number }>,
  deliveryFlatFeeCents = 500,
  freeDeliveryThresholdCents = 5000,
): CartCalculationResult {
  let itemCount = 0;
  let originalSubtotalCents = 0;
  let discountedSubtotalCents = 0;
  let hasUnavailableItems = false;

  const items: CartItemDto[] = entries.map(({ product, quantity }) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    const effectiveUnit = getEffectivePriceCents(
      product.priceCents,
      product.discountPriceCents,
    );
    const isAvailable = product.isActive && product.stockQuantity >= safeQty;
    if (!isAvailable) {
      hasUnavailableItems = true;
    }

    const lineTotalCents = effectiveUnit * safeQty;
    itemCount += safeQty;
    originalSubtotalCents += product.priceCents * safeQty;
    discountedSubtotalCents += lineTotalCents;

    return {
      productId: product.id,
      sku: product.sku,
      name: product.name,
      imageUrl: product.imageUrl ?? null,
      boxColor: product.boxColor,
      unitPriceCents: effectiveUnit,
      originalPriceCents: product.priceCents,
      quantity: safeQty,
      lineTotalCents,
      stockQuantity: product.stockQuantity,
      isAvailable,
    };
  });

  const discountCents = Math.max(0, originalSubtotalCents - discountedSubtotalCents);
  const deliveryChargeCents =
    discountedSubtotalCents === 0 || discountedSubtotalCents >= freeDeliveryThresholdCents
      ? 0
      : deliveryFlatFeeCents;
  const totalCents = discountedSubtotalCents + deliveryChargeCents;

  return {
    items,
    itemCount,
    subtotalCents: originalSubtotalCents,
    discountCents,
    deliveryChargeCents,
    totalCents,
    hasUnavailableItems,
  };
}
