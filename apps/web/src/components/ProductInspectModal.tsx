'use client';

import { useState } from 'react';
import { Hand, Minus, Package, Plus, X } from 'lucide-react';
import { useShopStore } from '@/stores/useShopStore';
import { formatPrice } from '@/lib/api';

export function ProductInspectModal() {
  const inspected = useShopStore((s) => s.inspectedProduct);
  const closeProductModal = useShopStore((s) => s.closeProductModal);
  const grabAndAddToCart = useShopStore((s) => s.grabAndAddToCart);
  const isAddingToCart = useShopStore((s) => s.isAddingToCart);

  const [quantity, setQuantity] = useState(1);

  if (!inspected) return null;

  const { product, slotKey } = inspected;
  const maxQty = Math.max(1, Math.min(20, product.stockQuantity));
  const safeQty = Math.min(quantity, maxQty);
  const hasDiscount =
    typeof product.discountPriceCents === 'number' &&
    product.discountPriceCents < product.priceCents;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-white/30 bg-slate-950/45 p-6 text-white shadow-[0_24px_64px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/25 shadow-inner"
              style={{ backgroundColor: product.boxColor }}
            >
              <Package className="h-6 w-6 text-slate-950/80" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                {product.categoryName ?? product.zoneId.replace('_', ' ')} • {product.sku}
              </span>
              <h2 className="text-lg font-extrabold leading-tight text-white">
                {product.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setQuantity(1);
              closeProductModal();
            }}
            className="rounded-xl p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-white/85">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-emerald-300">
                {formatPrice(product.effectivePriceCents)}
              </span>
              {hasDiscount ? (
                <span className="text-sm text-white/55 line-through">
                  {formatPrice(product.priceCents)}
                </span>
              ) : null}
            </div>
            {product.weightGrams ? (
              <span className="text-xs text-white/70">
                Weight: {product.weightGrams >= 1000 ? `${(product.weightGrams / 1000).toFixed(1)} kg` : `${product.weightGrams} g`}
              </span>
            ) : null}
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              product.isAvailable
                ? 'border-emerald-300/40 bg-emerald-400/20 text-emerald-200'
                : 'border-rose-300/40 bg-rose-400/20 text-rose-200'
            }`}
          >
            {product.isAvailable
              ? `${product.stockQuantity} in stock`
              : 'Out of Stock'}
          </span>
        </div>

        {/* Quantity Selector & Grab Action */}
        <div className="mt-5 flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-white transition hover:bg-white/15"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold">{safeQty}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-white transition hover:bg-white/15"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!product.isAvailable || isAddingToCart}
            onClick={async () => {
              const ok = await grabAndAddToCart(product, safeQty, slotKey);
              if (ok) setQuantity(1);
            }}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Hand className="h-4 w-4" />
            <span>
              {isAddingToCart
                ? 'Grabbing...'
                : `Grab & Add (${formatPrice(product.effectivePriceCents * safeQty)})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
