'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { GameHud } from './GameHud';
import { LandingOverlay } from './LandingOverlay';
import { ProductInspectModal } from './ProductInspectModal';
import { CartDrawer } from './CartDrawer';
import { CheckoutModal } from './CheckoutModal';
import { ShopView } from './ShopView';
import { useShopStore } from '@/stores/useShopStore';

const SupermarketCanvas = dynamic(
  () => import('@/game/SupermarketCanvas').then((mod) => mod.SupermarketCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-400 border-t-transparent" />
          <p className="text-sm font-medium tracking-wide text-slate-300">
            Loading OlivoMart 3D...
          </p>
        </div>
      </div>
    ),
  },
);

export function SupermarketExperience() {
  useEffect(() => {
    void useShopStore.getState().loadCatalogAndCart();
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <SupermarketCanvas />
      <LandingOverlay />
      <GameHud />
      <ProductInspectModal />
      <CartDrawer />
      <ShopView />
      <CheckoutModal />
    </main>
  );
}
