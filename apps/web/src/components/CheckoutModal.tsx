'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, CreditCard, Truck, X } from 'lucide-react';
import type { PaymentMethod } from '@3dshop/shared';
import { useShopStore } from '@/stores/useShopStore';
import { formatPrice } from '@/lib/api';

const PAYMENT_OPTIONS: Array<{ id: PaymentMethod; label: string; enabled: boolean }> = [
  { id: 'COD', label: 'Cash on Delivery', enabled: true },
  { id: 'SSLCOMMERZ', label: 'SSLCommerz (coming soon)', enabled: false },
  { id: 'BKASH', label: 'bKash (coming soon)', enabled: false },
];

const inputClass =
  'w-full rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-emerald-300/70 focus:outline-none';

export function CheckoutModal() {
  const isOpen = useShopStore((s) => s.isCheckoutOpen);
  const cart = useShopStore((s) => s.cart);
  const apiOnline = useShopStore((s) => s.apiOnline);
  const isPlacingOrder = useShopStore((s) => s.isPlacingOrder);
  const checkoutError = useShopStore((s) => s.checkoutError);
  const lastOrder = useShopStore((s) => s.lastOrder);
  const closeCheckout = useShopStore((s) => s.closeCheckout);
  const placeOrder = useShopStore((s) => s.placeOrder);

  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');

  if (!isOpen) return null;

  const items = cart?.items ?? [];

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void placeOrder({
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      instructions: instructions.trim() || undefined,
      paymentMethod,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/30 bg-slate-950/60 p-6 text-white shadow-[0_24px_64px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CreditCard className="h-5 w-5 text-emerald-300" />
            <h2 className="text-lg font-extrabold">Cashier &amp; Checkout</h2>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={closeCheckout}
            className="rounded-xl p-1.5 text-white/75 hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {lastOrder ? (
          <div data-testid="order-success" className="mt-6 space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-300" />
            <h3 className="text-xl font-extrabold">Order placed!</h3>
            <p className="text-sm text-white/80">
              Your order number is{' '}
              <strong className="font-mono text-emerald-200">{lastOrder.orderNumber}</strong>
            </p>
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4 text-left text-sm">
              {lastOrder.items.map((item) => (
                <div key={item.productId} className="flex justify-between py-0.5">
                  <span>
                    {item.quantity}× {item.productNameSnapshot}
                  </span>
                  <span>{formatPrice(item.lineTotalCents)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-white/15 pt-2 font-extrabold">
                <span>Total ({lastOrder.paymentMethod})</span>
                <span className="text-emerald-300">{formatPrice(lastOrder.totalCents)}</span>
              </div>
            </div>
            <p className="text-xs text-white/70">
              Delivering to {lastOrder.shipping.recipientName}, {lastOrder.shipping.address}
            </p>
            <button
              type="button"
              onClick={closeCheckout}
              className="rounded-2xl bg-emerald-400/90 px-6 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-300"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                <Truck className="h-4 w-4" /> Delivery details
              </h3>
              <input
                required
                minLength={2}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Full name"
                autoComplete="name"
                className={inputClass}
              />
              <input
                required
                minLength={6}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                autoComplete="tel"
                className={inputClass}
              />
              <textarea
                required
                minLength={5}
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery address"
                autoComplete="street-address"
                className={inputClass}
              />
              <input
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Delivery instructions (optional)"
                className={inputClass}
              />
              <fieldset className="space-y-1.5">
                <legend className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/70">
                  Payment
                </legend>
                {PAYMENT_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm ${
                      opt.enabled ? 'cursor-pointer bg-white/10' : 'cursor-not-allowed bg-white/5 text-white/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      disabled={!opt.enabled}
                      checked={paymentMethod === opt.id}
                      onChange={() => setPaymentMethod(opt.id)}
                    />
                    {opt.label}
                  </label>
                ))}
              </fieldset>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-emerald-200">Order summary</h3>
              <div className="max-h-48 space-y-1 overflow-y-auto rounded-2xl border border-white/20 bg-white/10 p-3 text-sm">
                {items.length === 0 ? (
                  <p className="text-white/70">Your cart is empty.</p>
                ) : (
                  items.map((item) => (
                    <div key={item.productId} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.quantity}× {item.name}
                      </span>
                      <span>{formatPrice(item.lineTotalCents)}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="space-y-1 rounded-2xl border border-white/20 bg-white/10 p-3 text-sm">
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
                  <span>Delivery</span>
                  <span>
                    {(cart?.deliveryChargeCents ?? 0) === 0
                      ? 'Free'
                      : formatPrice(cart?.deliveryChargeCents ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/15 pt-1.5 text-base font-extrabold">
                  <span>Total</span>
                  <span className="text-emerald-300">{formatPrice(cart?.totalCents ?? 0)}</span>
                </div>
              </div>

              {!apiOnline ? (
                <p className="rounded-xl border border-amber-300/40 bg-amber-400/10 p-2.5 text-xs text-amber-200">
                  Store API is offline — orders can&apos;t be placed until it&apos;s running.
                </p>
              ) : null}
              {checkoutError ? (
                <p
                  role="alert"
                  data-testid="checkout-error"
                  className="rounded-xl border border-rose-300/40 bg-rose-500/10 p-2.5 text-xs text-rose-200"
                >
                  {checkoutError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isPlacingOrder || items.length === 0 || !apiOnline || cart?.hasUnavailableItems}
                data-testid="place-order-btn"
                className="w-full rounded-2xl bg-emerald-400/90 px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50"
              >
                {isPlacingOrder ? 'Placing order…' : `Place Order • ${formatPrice(cart?.totalCents ?? 0)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
