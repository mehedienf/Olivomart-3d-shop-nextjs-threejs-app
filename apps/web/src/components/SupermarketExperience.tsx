'use client';

import dynamic from 'next/dynamic';
import { GameHud } from './GameHud';
import { LandingOverlay } from './LandingOverlay';

const SupermarketCanvas = dynamic(
  () => import('@/game/SupermarketCanvas').then((mod) => mod.SupermarketCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-400 border-t-transparent" />
          <p className="text-sm font-medium tracking-wide text-slate-300">
            Loading 3D Supermarket...
          </p>
        </div>
      </div>
    ),
  },
);

export function SupermarketExperience() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <SupermarketCanvas />
      <LandingOverlay />
      <GameHud />
    </main>
  );
}
