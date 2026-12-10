'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Hand, Minus, Package, Plus, RotateCw, X } from 'lucide-react';
import { SUPERMARKET_ZONES } from '@3dshop/shared';
import { getRemainingStock, useShopStore } from '@/stores/useShopStore';
import { formatPrice } from '@/lib/api';
import { ProductPackageMesh } from '@/game/environment/ProductPackageMesh';
import type { ProductDto } from '@3dshop/shared';

/** Rotatable 3D preview of the product (offline studio lighting, no network assets). */
function ProductPreview3D({ product }: { product: ProductDto }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0.35, 0.16, 1.0], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: 'none' }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 3, 2]} intensity={1.6} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 2]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1} color="#bae6fd" position={[-4, 1, 1]} scale={[3, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#fde68a" position={[4, 1, -1]} scale={[3, 4, 1]} />
      </Environment>
      <group scale={1.3} position={[0, 0.02, 0]}>
        <ProductPackageMesh
          boxColor={product.boxColor}
          name={product.name}
          zoneId={product.zoneId}
        />
      </group>
      <ContactShadows position={[0, -0.27, 0]} opacity={0.45} scale={1.6} blur={2.4} far={0.8} />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom
        minDistance={0.55}
        maxDistance={1.8}
        autoRotate
        autoRotateSpeed={2.2}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}

export function ProductInspectModal() {
  const inspected = useShopStore((s) => s.inspectedProduct);
  const closeProductModal = useShopStore((s) => s.closeProductModal);
  const grabAndAddToCart = useShopStore((s) => s.grabAndAddToCart);
  const isAddingToCart = useShopStore((s) => s.isAddingToCart);
  const cart = useShopStore((s) => s.cart);
  const actionFeedback = useShopStore((s) => s.actionFeedback);

  const [quantity, setQuantity] = useState(1);

  if (!inspected) return null;

  const { product } = inspected;
  const remaining = getRemainingStock(cart, product);
  const inCart = cart?.items.find((i) => i.productId === product.id)?.quantity ?? 0;
  const maxQty = Math.max(1, Math.min(20, remaining));
  const safeQty = Math.min(quantity, maxQty);
  const hasDiscount =
    typeof product.discountPriceCents === 'number' &&
    product.discountPriceCents < product.priceCents;
  const zoneName =
    product.categoryName ??
    SUPERMARKET_ZONES.find((z) => z.id === product.zoneId)?.name ??
    product.zoneId;
  const soldOut = remaining <= 0;

  const close = () => {
    setQuantity(1);
    closeProductModal();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-3 backdrop-blur-2xl sm:p-6"
      onClick={close}
    >
      <div
        role="dialog"
        aria-label={`${product.name} details`}
        onClick={(e) => e.stopPropagation()}
        className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/25 bg-slate-950/40 text-white shadow-[0_24px_80px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-2xl md:grid-cols-2"
      >
        {/* Left: 3D preview */}
        <div
          data-testid="product-preview-3d"
          className="relative h-72 bg-gradient-to-br from-white/10 via-white/5 to-transparent md:h-auto md:min-h-[460px]"
        >
          <ProductPreview3D product={product} />
          <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/40 px-3 py-1 text-[11px] text-white/80 backdrop-blur-md">
            <RotateCw className="h-3 w-3" />
            Drag to rotate • scroll to zoom
          </div>
        </div>

        {/* Right: details */}
        <div className="flex flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/25 shadow-inner"
                style={{ backgroundColor: product.boxColor }}
              >
                <Package className="h-5 w-5 text-slate-950/80" />
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  {zoneName} • {product.sku}
                </span>
                <h2 className="text-xl font-extrabold leading-tight">{product.name}</h2>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="rounded-xl p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-white/85">{product.description}</p>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-300">
              {formatPrice(product.effectivePriceCents)}
            </span>
            {hasDiscount ? (
              <span className="text-sm text-white/55 line-through">
                {formatPrice(product.priceCents)}
              </span>
            ) : null}
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-2xl border border-white/20 bg-white/10 px-3 py-2.5">
              <dt className="text-white/60">Availability</dt>
              <dd
                data-testid="remaining-stock"
                className={`mt-0.5 text-sm font-bold ${soldOut ? 'text-rose-300' : 'text-sky-200'}`}
              >
                {soldOut ? 'Sold out' : `${remaining} left`}
              </dd>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 px-3 py-2.5">
              <dt className="text-white/60">In your cart</dt>
              <dd className="mt-0.5 text-sm font-bold text-white">{inCart}</dd>
            </div>
            {product.weightGrams ? (
              <div className="col-span-2 rounded-2xl border border-white/20 bg-white/10 px-3 py-2.5">
                <dt className="text-white/60">Weight</dt>
                <dd className="mt-0.5 text-sm font-bold text-white">
                  {product.weightGrams >= 1000
                    ? `${(product.weightGrams / 1000).toFixed(1)} kg`
                    : `${product.weightGrams} g`}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-auto pt-6">
            {actionFeedback ? (
              <p className="mb-2 text-xs font-semibold text-emerald-300">{actionFeedback}</p>
            ) : null}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 p-1.5">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={soldOut}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:bg-white/15 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{soldOut ? 0 : safeQty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={soldOut}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:bg-white/15 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                data-testid="add-to-cart-btn"
                disabled={soldOut || isAddingToCart}
                onClick={async () => {
                  const ok = await grabAndAddToCart(product, safeQty);
                  if (ok) setQuantity(1);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Hand className="h-4 w-4" />
                <span>
                  {isAddingToCart
                    ? 'Adding...'
                    : soldOut
                      ? 'Sold out'
                      : `Add to Cart (${formatPrice(product.effectivePriceCents * safeQty)})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
