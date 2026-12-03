'use client';

import { ArrowRight, Camera, Gamepad2, Monitor, ShoppingBag, User } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import type { CharacterGender, GraphicsQuality } from '@3dshop/shared';

const CHARACTER_CHOICES: Array<{ id: CharacterGender; label: string; accent: string; desc: string }> = [
  {
    id: 'female',
    label: 'Female Shopper',
    accent: 'border-pink-400/60 bg-pink-500/15 text-pink-200',
    desc: 'Lightweight articulated 3D female shopper',
  },
  {
    id: 'male',
    label: 'Male Shopper',
    accent: 'border-sky-400/60 bg-sky-500/15 text-sky-200',
    desc: 'Lightweight articulated 3D male shopper',
  },
];

const QUALITY_CHOICES: Array<{ id: GraphicsQuality; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export function LandingOverlay() {
  const hasStarted = useGameStore((s) => s.hasStarted);
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const setSelectedCharacter = useGameStore((s) => s.setSelectedCharacter);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const startExperience = useGameStore((s) => s.startExperience);

  if (hasStarted) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl border border-white/30 bg-slate-950/40 p-6 text-white shadow-[0_24px_64px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                OLIVOMART
              </h1>
              <p className="text-xs font-medium uppercase tracking-widest text-emerald-400">
                Interactive 3D Virtual Supermarket
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            Phase 1 Prototype
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Step inside an interactive 3D supermarket. Walk through 9 product aisles, test
          automatic entrance doors, inspect promotional islands and checkout lanes, and switch
          seamlessly between third-person and first-person cameras.
        </p>

        {/* Character Selection */}
        <div className="mt-6">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <User className="h-4 w-4 text-emerald-400" />
            <span>Select Character Preset</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CHARACTER_CHOICES.map((char) => {
              const active = selectedCharacter === char.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => setSelectedCharacter(char.id)}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left backdrop-blur-md transition ${
                    active
                      ? char.accent
                      : 'border-white/20 bg-white/10 text-white/85 hover:border-white/35 hover:bg-white/15'
                  }`}
                >
                  <span className="text-sm font-bold">{char.label}</span>
                  <span className="mt-1 text-xs opacity-80">{char.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Graphics Quality & Controls Summary */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/75">
              <Monitor className="h-4 w-4 text-sky-300" />
              <span>Graphics Quality</span>
            </div>
            <div className="flex gap-2">
              {QUALITY_CHOICES.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setGraphicsQuality(q.id)}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${
                    graphicsQuality === q.id
                      ? 'bg-emerald-400/90 text-slate-950 shadow-sm'
                      : 'border border-white/15 bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 text-xs text-white/85 backdrop-blur-md">
            <div className="mb-2 flex items-center gap-2 font-semibold uppercase tracking-wider text-slate-400">
              <Gamepad2 className="h-4 w-4 text-amber-400" />
              <span>Desktop Controls</span>
            </div>
            <ul className="space-y-1">
              <li>
                <strong className="text-white">WASD</strong> move •{' '}
                <strong className="text-white">Shift</strong> run •{' '}
                <strong className="text-white">Space</strong> jump
              </li>
              <li className="flex items-center gap-1">
                <Camera className="h-3.5 w-3.5 text-emerald-400" />
                <span>
                  <strong className="text-white">C</strong> toggles 1st / 3rd Person •{' '}
                  <strong className="text-white">Mouse</strong> look
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={startExperience}
            data-testid="enter-supermarket-btn"
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
          >
            <span>Enter 3D Supermarket</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
