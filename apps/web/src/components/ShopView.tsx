'use client';

import { useMemo, useState } from 'react';
import { Plus, Search, ShoppingCart, X } from 'lucide-react';
import { SUPERMARKET_ZONES, type ZoneId } from '@3dshop/shared';
import { useShopStore } from '@/stores/useShopStore';
import { formatPrice } from '@/lib/api';

const ZONE_NAMES = new Map<ZoneId, string>(SUPERMARKET_ZONES.map((z) => [z.id, z.name]));

/** Flat 2D catalog view: browse, search and add products without walking the 3D store. */
export function ShopView() {
  const isOpen = useShopStore((s) => s.isShopViewOpen);
  const setShopViewOpen = useShopStore((s) => s.setShopViewOpen);
  const allProducts = useShopStore((s) => s.allProducts);
  const cart = useShopStore((s) => s.cart);
  const isAddingToCart = useShopStore((s) => s.isAddingToCart);
  const grabAndAddToCart = useShopStore((s) => s.grabAndAddToCart);
  const openCheckout = useShopStore((s) => s.openCheckout);
  const actionFeedback = useShopStore((s) => s.actionFeedback);

  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<ZoneId | 'all'>('all');

  const zones = useMemo(
    () => Array.from(new Set(allProducts.map((p) => p.zoneId))),
    [allProducts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter(
      (p) =>
        p.isActive &&
        (zone === 'all' || p.zoneId === zone) &&
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)),
    );
  }, [allProducts, query, zone]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-slate-950/80 p-4 text-white backdrop-blur-xl sm:p-8">
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">OlivoMart — 2D Shop</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCheckout}
              disabled={(cart?.itemCount ?? 0) === 0}
              className="flex items-center gap-2 rounded-xl bg-emerald-400/90 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50"
            >
              <ShoppingCart className="h-4 w-4" />
              Checkout ({cart?.itemCount ?? 0}) • {formatPrice(cart?.totalCents ?? 0)}
            </button>
            <button
              type="button"
              aria-label="Close 2D shop"
              onClick={() => setShopViewOpen(false)}
              className="rounded-xl p-2 text-white/75 hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/50" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or SKU"
              className="w-full rounded-xl border border-white/25 bg-white/10 py-2 pl-9 pr-3 text-sm placeholder:text-white/40 focus:border-emerald-300/70 focus:outline-none"
            />
          </div>
          {(['all', ...zones] as Array<ZoneId | 'all'>).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZone(z)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                zone === z
                  ? 'bg-emerald-400/90 text-slate-950'
                  : 'border border-white/25 bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {z === 'all' ? 'All' : (ZONE_NAMES.get(z) ?? z)}
            </button>
          ))}
        </div>

        {actionFeedback ? (
          <p className="mt-3 text-xs font-semibold text-emerald-300">{actionFeedback}</p>
        ) : null}

        <div className="mt-4 grid flex-1 grid-cols-1 content-start gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <p className="col-span-full py-12 text-center text-sm text-white/70">
              No products match your search.
            </p>
          ) : (
            filtered.map((p) => {
              const hasDiscount = p.effectivePriceCents < p.priceCents;
              const soldOut = !p.isAvailable || p.stockQuantity <= 0;
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5"
                >
                  <div
                    className="h-14 w-14 shrink-0 rounded-xl border border-white/25"
                    style={{ backgroundColor: p.boxColor }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{p.name}</p>
                    <p className="text-[11px] text-white/60">
                      {ZONE_NAMES.get(p.zoneId) ?? p.zoneId} • {p.sku}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-emerald-300">
                      {formatPrice(p.effectivePriceCents)}
                      {hasDiscount ? (
                        <span className="ml-1.5 text-xs font-normal text-white/50 line-through">
                          {formatPrice(p.priceCents)}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={soldOut || isAddingToCart}
                    onClick={() => void grabAndAddToCart(p, 1)}
                    aria-label={`Add ${p.name} to cart`}
                    className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-emerald-400/90 px-3 text-xs font-bold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50"
                  >
                    {soldOut ? (
                      'Sold out'
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" /> Add
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
