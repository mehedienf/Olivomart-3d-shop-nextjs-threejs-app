'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Eye,
  Hand,
  Keyboard,
  Layers,
  LayoutGrid,
  Monitor,
  MousePointerClick,
  RotateCcw,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { getRemainingStock, useShopStore } from '@/stores/useShopStore';
import { formatPrice } from '@/lib/api';
import type { GraphicsQuality } from '@3dshop/shared';

const QUALITY_OPTIONS: GraphicsQuality[] = ['low', 'medium', 'high'];

function StockBadge({ remaining }: { remaining: number }) {
  return (
    <span
      data-testid="stock-badge"
      className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${
        remaining > 0
          ? 'border-sky-300/40 bg-sky-400/20 text-sky-100'
          : 'border-rose-300/40 bg-rose-400/20 text-rose-100'
      }`}
    >
      {remaining > 0 ? `${remaining} left` : 'Sold out'}
    </span>
  );
}

export function GameHud() {
  const hasStarted = useGameStore((s) => s.hasStarted);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const isPointerLocked = useGameStore((s) => s.isPointerLocked);
  const isRunning = useGameStore((s) => s.isRunning);
  const carryMode = useGameStore((s) => s.carryMode);
  const setCarryMode = useGameStore((s) => s.setCarryMode);
  const activePrompt = useGameStore((s) => s.activePrompt);
  const currentZone = useGameStore((s) => s.currentZone);
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const [dismissedBasketTip, setDismissedBasketTip] = useState(false);

  const cart = useShopStore((s) => s.cart);
  const hoveredProduct = useShopStore((s) => s.hoveredProduct);
  const heldProduct = useShopStore((s) => s.heldProduct);
  const inspectedProduct = useShopStore((s) => s.inspectedProduct);
  const isCartOpen = useShopStore((s) => s.isCartOpen);
  const isCheckoutOpen = useShopStore((s) => s.isCheckoutOpen);
  const isShopViewOpen = useShopStore((s) => s.isShopViewOpen);
  const setShopViewOpen = useShopStore((s) => s.setShopViewOpen);
  const openCheckout = useShopStore((s) => s.openCheckout);
  const setCartOpen = useShopStore((s) => s.setCartOpen);
  const cartItemCount = useShopStore((s) => s.cart?.itemCount ?? 0);
  const cartTotalCents = useShopStore((s) => s.cart?.totalCents ?? 0);
  const actionFeedback = useShopStore((s) => s.actionFeedback);
  const apiOnline = useShopStore((s) => s.apiOnline);
  const pickProductToHand = useShopStore((s) => s.pickProductToHand);
  const putHeldProductInCart = useShopStore((s) => s.putHeldProductInCart);
  const putBackHeldProduct = useShopStore((s) => s.putBackHeldProduct);
  const openProductModal = useShopStore((s) => s.openProductModal);

  if (!hasStarted) return null;

  const isModalOpen =
    Boolean(inspectedProduct) || isCartOpen || isCheckoutOpen || isShopViewOpen;

  const showEntranceBasketTip =
    currentZone?.id === 'entrance' &&
    carryMode === 'none' &&
    !activePrompt &&
    !hoveredProduct &&
    !dismissedBasketTip;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Brand & Current Zone Pill */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/25 bg-slate-950/35 px-4 py-2.5 text-white shadow-[0_8px_32px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/20 text-emerald-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wide drop-shadow-sm">OLIVOMART</span>
              <span className="rounded-full border border-emerald-300/30 bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                3D Store
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-white/85">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: currentZone?.accentColor ?? '#94a3b8' }}
              />
              <span>
                {currentZone
                  ? `${currentZone.name} (${currentZone.aisleLabel})`
                  : 'Main Walkway'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls: Camera Mode, Graphics Preset, Menu */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleCameraMode}
            data-testid="camera-toggle-btn"
            className="flex items-center gap-2 rounded-xl border border-white/25 bg-slate-950/35 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:border-emerald-300/50 hover:bg-slate-950/50"
          >
            {cameraMode === 'first_person' ? (
              <Eye className="h-4 w-4 text-sky-300" />
            ) : (
              <Camera className="h-4 w-4 text-emerald-300" />
            )}
            <span>
              {cameraMode === 'first_person' ? 'First Person (1P)' : 'Third Person (3P)'}
            </span>
            <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 text-[10px] text-white">C</kbd>
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-white/25 bg-slate-950/35 p-1 text-xs text-white shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl">
            <Monitor className="ml-2 mr-1 h-3.5 w-3.5 text-white/70" />
            {QUALITY_OPTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setGraphicsQuality(q)}
                className={`rounded-lg px-2.5 py-1 capitalize transition ${
                  graphicsQuality === q
                    ? 'bg-emerald-400/90 font-semibold text-slate-950 shadow-sm'
                    : 'text-white/85 hover:bg-white/15'
                }`}
              >
                {q}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShopViewOpen(true)}
            data-testid="open-shop-view-btn"
            className="flex items-center gap-2 rounded-xl border border-white/25 bg-slate-950/35 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:border-sky-300/60 hover:bg-slate-950/50"
          >
            <LayoutGrid className="h-4 w-4 text-sky-300" />
            <span>2D Shop</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            data-testid="open-cart-btn"
            className="flex items-center gap-2 rounded-xl border border-emerald-300/40 bg-slate-950/35 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:border-emerald-300/70 hover:bg-slate-950/50"
          >
            <ShoppingCart className="h-4 w-4 text-emerald-300" />
            <span>Cart ({cartItemCount})</span>
            {cartTotalCents > 0 ? (
              <span className="rounded-md bg-emerald-400/25 px-1.5 py-0.5 text-[11px] font-bold text-emerald-200">
                {formatPrice(cartTotalCents)}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={returnToMenu}
            className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-slate-950/35 px-3 py-2 text-xs font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:bg-slate-950/50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Prominent Centered Glassmorphic Camera Look Instruction (hidden when a modal/cart is open) */}
      {!isPointerLocked && !isModalOpen ? (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-white/30 bg-slate-950/35 px-9 py-7 text-center text-white shadow-[0_16px_48px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl">
            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-300/35 bg-emerald-400/20 text-emerald-300">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-2xl bg-emerald-400/25" />
              <MousePointerClick className="relative h-7 w-7" />
            </span>
            <h2 className="text-xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-2xl">
              Click anywhere to look around
            </h2>
            <p className="text-sm text-white/85 drop-shadow-sm">
              Move mouse to turn camera &amp; character • Press{' '}
              <kbd className="rounded-md border border-white/30 bg-white/20 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                Esc
              </kbd>{' '}
              anytime to release cursor
            </p>
          </div>
        </div>
      ) : null}

      {/* Center Focus / Target Reticle (shown in both 1st-Person & 3rd-Person when looking around) */}
      {isPointerLocked ? (
        <div className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="h-2.5 w-2.5 rounded-full border-2 border-white/90 bg-emerald-400/60 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
        </div>
      ) : null}

      {/* Entrance Welcome Guidance Toast (frosted glass) */}
      {showEntranceBasketTip ? (
        <div
          data-testid="entrance-basket-tip"
          className="pointer-events-none fixed bottom-28 left-1/2 z-20 -translate-x-1/2"
        >
          <div className="pointer-events-auto flex items-center gap-3.5 rounded-2xl border border-white/30 bg-slate-950/35 px-5 py-3.5 text-white shadow-[0_12px_36px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-2xl">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-300/35 bg-emerald-400/20 text-emerald-300">
              <ArrowLeft className="h-5 w-5 animate-pulse" />
            </div>
            <div className="pr-1">
              <div className="flex items-center gap-1.5 text-sm font-bold text-white drop-shadow-sm">
                <ShoppingBasket className="h-4 w-4 text-emerald-300" />
                <span>Pick a Basket or Cart from your left</span>
              </div>
              <p className="mt-0.5 text-xs text-white/85">
                Head to <strong className="text-emerald-200">CARTS &amp; BASKETS</strong> on the
                left side and press{' '}
                <kbd className="rounded border border-white/25 bg-white/20 px-1.5 py-0.5 font-mono text-[11px] text-white">
                  E
                </kbd>
              </p>
            </div>
            <button
              type="button"
              aria-label="Dismiss tip"
              onClick={() => setDismissedBasketTip(true)}
              className="rounded-lg p-1 text-white/70 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Action Feedback Toast (e.g., Grabbed 1x Product) */}
      {actionFeedback ? (
        <div className="pointer-events-none fixed left-1/2 top-20 z-30 -translate-x-1/2">
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-300/40 bg-slate-950/45 px-4 py-2 text-xs font-bold text-emerald-200 shadow-xl backdrop-blur-2xl">
            <Hand className="h-4 w-4 text-emerald-300" />
            <span>{actionFeedback}</span>
          </div>
        </div>
      ) : null}

      {/* Held Product Action Bar (Step 2: Put Held Product into Cart / Basket or Put Back) */}
      {heldProduct && !isModalOpen ? (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-20 -translate-x-1/2">
          <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-2xl border border-emerald-300/45 bg-slate-950/40 px-5 py-3.5 text-center text-white shadow-[0_12px_36px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl">
            <div className="flex items-center gap-2">
              <Hand className="h-4 w-4 text-emerald-300" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                In Your Hand
              </span>
              <span className="text-sm font-extrabold text-white">
                {heldProduct.product.name}
              </span>
              <span className="rounded-lg bg-emerald-400/25 px-2 py-0.5 text-xs font-bold text-emerald-200">
                {formatPrice(heldProduct.product.effectivePriceCents)}
              </span>
              <StockBadge remaining={getRemainingStock(cart, heldProduct.product)} />
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => void putHeldProductInCart()}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-400/90 px-3.5 py-1.5 font-bold text-slate-950 transition hover:bg-emerald-300"
              >
                <kbd className="rounded bg-slate-950/20 px-1.5 py-0.5 font-mono text-[11px]">F</kbd>
                <span>
                  {carryMode === 'basket'
                    ? 'Put in Basket'
                    : 'Put in Cart'}
                </span>
              </button>
              <button
                type="button"
                onClick={putBackHeldProduct}
                className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 font-semibold text-white transition hover:bg-white/25"
              >
                <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">Q</kbd>
                <span>Put Back</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Dynamic Product Target Card (Step 1: Pick up product from shelf into hand) */}
      {hoveredProduct && !heldProduct && !activePrompt && !isModalOpen ? (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-20 -translate-x-1/2">
          <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-2xl border border-white/30 bg-slate-950/40 px-5 py-3.5 text-center text-white shadow-[0_12px_36px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl">
            <div className="flex items-center gap-2.5">
              <span
                className="h-3.5 w-3.5 rounded-sm border border-white/40"
                style={{ backgroundColor: hoveredProduct.product.boxColor }}
              />
              <span className="text-sm font-extrabold drop-shadow-sm">
                {hoveredProduct.product.name}
              </span>
              <span className="rounded-lg bg-emerald-400/25 px-2 py-0.5 text-xs font-bold text-emerald-200">
                {formatPrice(hoveredProduct.product.effectivePriceCents)}
              </span>
              <StockBadge remaining={getRemainingStock(cart, hoveredProduct.product)} />
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() =>
                  pickProductToHand(
                    hoveredProduct.product,
                    hoveredProduct.slotKey,
                  )
                }
                className="flex items-center gap-1.5 rounded-xl bg-emerald-400/90 px-3 py-1.5 font-bold text-slate-950 transition hover:bg-emerald-300"
              >
                <kbd className="rounded bg-slate-950/20 px-1.5 py-0.5 font-mono text-[11px]">F</kbd>
                <span>Pick up in Hand</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openProductModal(
                    hoveredProduct.product,
                    hoveredProduct.slotKey,
                  )
                }
                className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 font-semibold text-white transition hover:bg-white/25"
              >
                <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">E</kbd>
                <span>Inspect</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Floating Action Prompt (frosted glass) */}
      {activePrompt ? (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-20 -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              if (activePrompt.id === 'pick_cart') setCarryMode('cart', activePrompt.cartIndex);
              else if (activePrompt.id === 'pick_basket') setCarryMode('basket');
              else if (activePrompt.id === 'return_carrier') setCarryMode('none');
              else if (activePrompt.id === 'checkout') openCheckout();
            }}
            data-testid="interaction-prompt"
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/30 bg-slate-950/35 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_36px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl transition hover:scale-[1.02] hover:border-emerald-300/50 hover:bg-slate-950/50"
          >
            <kbd className="flex h-6 min-w-6 items-center justify-center rounded-md bg-emerald-400/90 px-1.5 font-mono text-xs font-bold text-slate-950">
              {activePrompt.keyHint}
            </kbd>
            <span className="drop-shadow-sm">{activePrompt.label}</span>
          </button>
        </div>
      ) : null}

      {/* Bottom Bar: Controls Legend & Avatar Status (frosted glass) */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="rounded-2xl border border-white/25 bg-slate-950/35 px-4 py-3 text-xs text-white/90 shadow-[0_8px_32px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl">
          <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-300">
            <Keyboard className="h-3.5 w-3.5" />
            <span>Controls</span>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-1 sm:grid-cols-3">
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">W A S D</kbd> Move
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">Shift</kbd> Run
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">Space</kbd> Jump
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">C</kbd> Switch Camera
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">E</kbd> Cart / Inspect
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">F</kbd> Pick / Put in Cart
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">Q</kbd> Put Back
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">Mouse</kbd> Look
            </span>
            <span>
              <kbd className="rounded border border-white/20 bg-white/15 px-1.5 py-0.5 font-mono">Scroll</kbd> 3P Zoom
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-white/25 bg-slate-950/35 px-4 py-2.5 text-xs text-white/90 shadow-[0_8px_32px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl">
          <User className="h-4 w-4 text-sky-400" />
          <span className="capitalize">{selectedCharacter} Avatar</span>
          <span className="text-slate-500">•</span>
          {carryMode === 'cart' ? (
            <ShoppingCart className="h-4 w-4 text-sky-400" />
          ) : (
            <ShoppingBasket
              className={`h-4 w-4 ${carryMode === 'basket' ? 'text-emerald-400' : 'text-slate-500'}`}
            />
          )}
          <span
            className={
              carryMode === 'cart'
                ? 'font-semibold text-sky-300'
                : carryMode === 'basket'
                  ? 'font-semibold text-emerald-300'
                  : 'text-slate-400'
            }
          >
            {carryMode === 'cart'
              ? 'Pushing Cart'
              : carryMode === 'basket'
                ? 'Holding Basket'
                : 'Hands Free'}
          </span>
          <span className="text-slate-500">•</span>
          <Layers className="h-4 w-4 text-amber-400" />
          <span>{isRunning ? 'Running' : 'Walking / Idle'}</span>
          <span className="text-slate-500">•</span>
          <span className={apiOnline ? 'text-emerald-300' : 'text-amber-300'}>
            {apiOnline ? 'DB Live' : 'API Offline'}
          </span>
        </div>
      </div>
    </div>
  );
}
