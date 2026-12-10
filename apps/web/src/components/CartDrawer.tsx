'use client';

import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useShopStore } from '@/stores/useShopStore';
import { formatPrice } from '@/lib/api';

export function CartDrawer() {
  const isCartOpen = useShopStore((s) => s.isCartOpen);
  const setCartOpen = useShopStore((s) => s.setCartOpen);
  const cart = useShopStore((s) => s.cart);
  const updateCartQuantity = useShopStore((s) => s.updateCartQuantity);
  const removeCartItem = useShopStore((s) => s.removeCartItem);
  const openCheckout = useShopStore((s) => s.openCheckout);

  if (!isCartOpen) return null;

  const items = cart?.items ?? [];

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-950/30 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/25 bg-slate-950/50 p-6 text-white shadow-[0_0_48px_rgba(0,0,0,0.45),inset_1px_0_0_rgba(255,255,255,0.2)] backdrop-blur-2xl">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-emerald-300" />
            <h2 className="text-lg font-extrabold">Your OlivoMart Cart</h2>
            <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
              {cart?.itemCount ?? 0}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-xl p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/5 p-6 text-center text-sm text-white/75">
              <ShoppingCart className="mb-2 h-8 w-8 text-white/40" />
              <p className="font-semibold text-white">Your cart is empty</p>
              <p className="mt-1 text-xs text-white/70">
                Aim at any shelf product and press <strong>F</strong> to grab it with your hand or{' '}
                <strong>E</strong> to inspect.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-10 w-10 shrink-0 rounded-xl border border-white/25"
                    style={{ backgroundColor: item.boxColor }}
                  />
                  <div>
                    <p className="text-sm font-bold leading-tight text-white">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-300">
                      {formatPrice(item.unitPriceCents)} each
                    </p>
                    {!item.isAvailable ? (
                      <p className="text-[11px] font-semibold text-rose-300">
                        Only {item.stockQuantity} left in stock
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void updateCartQuantity(item.productId, item.quantity - 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 hover:bg-white/20"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => void updateCartQuantity(item.productId, item.quantity + 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 hover:bg-white/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeCartItem(item.productId)}
                    className="ml-1 rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Server-Calculated Totals */}
        <div className="mt-4 space-y-2 rounded-2xl border border-white/20 bg-white/10 p-4 text-sm backdrop-blur-md">
          <div className="flex justify-between text-white/80">
            <span>Subtotal</span>
            <span>{formatPrice(cart?.subtotalCents ?? 0)}</span>
          </div>
          {(cart?.discountCents ?? 0) > 0 ? (
            <div className="flex justify-between text-emerald-300">
              <span>Discount</span>
              <span>-{formatPrice(cart?.discountCents ?? 0)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-white/80">
            <span>Est. Delivery</span>
            <span>
              {(cart?.deliveryChargeCents ?? 0) === 0
                ? 'Free'
                : formatPrice(cart?.deliveryChargeCents ?? 0)}
            </span>
          </div>
          <div className="flex justify-between border-t border-white/15 pt-2 text-base font-extrabold text-white">
            <span>Total</span>
            <span className="text-emerald-300">{formatPrice(cart?.totalCents ?? 0)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={items.length === 0 || cart?.hasUnavailableItems}
          onClick={openCheckout}
          data-testid="proceed-checkout-btn"
          className="mt-3 w-full rounded-2xl bg-emerald-400/90 px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50"
        >
          {cart?.hasUnavailableItems ? 'Fix unavailable items to continue' : 'Proceed to Checkout'}
        </button>
      </div>
    </div>
  );
}
