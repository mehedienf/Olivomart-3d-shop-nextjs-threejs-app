'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Eye,
  Keyboard,
  Layers,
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
import type { GraphicsQuality } from '@3dshop/shared';

const QUALITY_OPTIONS: GraphicsQuality[] = ['low', 'medium', 'high'];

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

  if (!hasStarted) return null;

  const showEntranceBasketTip =
    currentZone?.id === 'entrance' &&
    carryMode === 'none' &&
    !activePrompt &&
    !dismissedBasketTip;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Brand & Current Zone Pill */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-white shadow-xl backdrop-blur-md">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wide">OLIVOMART</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                3D Store
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-300">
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
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-emerald-400/50 hover:bg-slate-900"
          >
            {cameraMode === 'first_person' ? (
              <Eye className="h-4 w-4 text-sky-400" />
            ) : (
              <Camera className="h-4 w-4 text-emerald-400" />
            )}
            <span>
              {cameraMode === 'first_person' ? 'First Person (1P)' : 'Third Person (3P)'}
            </span>
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">C</kbd>
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-slate-950/75 p-1 text-xs text-white shadow-lg backdrop-blur-md">
            <Monitor className="ml-2 mr-1 h-3.5 w-3.5 text-slate-400" />
            {QUALITY_OPTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setGraphicsQuality(q)}
                className={`rounded-lg px-2.5 py-1 capitalize transition ${
                  graphicsQuality === q
                    ? 'bg-emerald-500 font-semibold text-slate-950'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {q}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={returnToMenu}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-xs font-medium text-slate-200 shadow-lg backdrop-blur-md transition hover:bg-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Sleek Top-Center Camera Look Instruction (never blocks character or crosshair) */}
      {!isPointerLocked ? (
        <div className="pointer-events-none fixed left-1/2 top-20 z-20 -translate-x-1/2 sm:top-6">
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/35 bg-slate-950/85 px-4 py-2 text-xs text-slate-100 shadow-2xl shadow-emerald-950/50 backdrop-blur-md">
            <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-xl bg-emerald-400/25" />
              <MousePointerClick className="relative h-4 w-4" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="font-semibold text-white">
                Click anywhere to look around
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                Move mouse to turn • Press{' '}
                <kbd className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
                  Esc
                </kbd>{' '}
                to show cursor
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {/* Center First-Person Crosshair */}
      {cameraMode === 'first_person' ? (
        <div className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="h-2.5 w-2.5 rounded-full border-2 border-white/90 bg-emerald-400/60 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
        </div>
      ) : null}

      {/* Entrance Welcome Guidance Toast (appears immediately upon entering the store) */}
      {showEntranceBasketTip ? (
        <div
          data-testid="entrance-basket-tip"
          className="pointer-events-none fixed bottom-28 left-1/2 z-20 -translate-x-1/2"
        >
          <div className="pointer-events-auto flex items-center gap-3.5 rounded-2xl border border-emerald-400/45 bg-slate-950/90 px-4 py-3 text-white shadow-2xl shadow-emerald-950/60 backdrop-blur-md">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <ArrowLeft className="h-5 w-5 animate-pulse" />
            </div>
            <div className="pr-1">
              <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                <ShoppingBasket className="h-4 w-4 text-emerald-400" />
                <span>Pick a Basket or Cart from your left</span>
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                Head to <strong className="text-emerald-300">CARTS &amp; BASKETS</strong> on the
                left side and press{' '}
                <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[11px] text-white">
                  E
                </kbd>
              </p>
            </div>
            <button
              type="button"
              aria-label="Dismiss tip"
              onClick={() => setDismissedBasketTip(true)}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Floating Action Prompt (cleanly positioned above bottom bar) */}
      {activePrompt ? (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-20 -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              if (activePrompt.id === 'pick_cart') setCarryMode('cart', activePrompt.cartIndex);
              else if (activePrompt.id === 'pick_basket') setCarryMode('basket');
              else if (activePrompt.id === 'return_carrier') setCarryMode('none');
            }}
            data-testid="interaction-prompt"
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-emerald-400/50 bg-slate-950/90 px-5 py-2.5 text-sm font-semibold text-white shadow-2xl shadow-emerald-500/20 backdrop-blur-md transition hover:scale-[1.02] hover:bg-slate-900"
          >
            <kbd className="flex h-6 min-w-6 items-center justify-center rounded-md bg-emerald-500 px-1.5 font-mono text-xs font-bold text-slate-950">
              {activePrompt.keyHint}
            </kbd>
            <span>{activePrompt.label}</span>
          </button>
        </div>
      ) : null}

      {/* Bottom Bar: Controls Legend & Avatar Status */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="rounded-2xl border border-white/15 bg-slate-950/75 px-4 py-3 text-xs text-slate-200 shadow-xl backdrop-blur-md">
          <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-400">
            <Keyboard className="h-3.5 w-3.5" />
            <span>Controls</span>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-1 sm:grid-cols-3">
            <span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">W A S D</kbd> Move
            </span>
            <span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">Shift</kbd> Run
            </span>
            <span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">Space</kbd> Jump
            </span>
            <span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">C</kbd> Switch Camera
            </span>
            <span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">E</kbd> Cart / Basket
            </span>
            <span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">Mouse</kbd> Look
            </span>
            <span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">Scroll</kbd> 3P Zoom
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/75 px-4 py-2.5 text-xs text-slate-200 shadow-xl backdrop-blur-md">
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
        </div>
      </div>
    </div>
  );
}
