'use client';

import { Component, Suspense, useMemo, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { ZoneId } from '@3dshop/shared';

/**
 * Blender-authored GLB kit (see tools/blender/build_assets.py).
 * Models are textureless PBR (tiny files, mobile friendly). Materials named "body" and
 * "accent" are tinted at runtime; everything else is used as authored.
 */
export const MODEL_URLS = {
  box: '/models/product_box.glb',
  bottle: '/models/product_bottle.glb',
  jar: '/models/product_jar.glb',
  bag: '/models/product_bag.glb',
  shelfBay: '/models/shelf_bay.glb',
  cart: '/models/shopping_cart.glb',
  counter: '/models/checkout_counter.glb',
  ceilingLight: '/models/ceiling_light.glb',
  chiller: '/models/chiller_unit.glb',
  plant: '/models/potted_plant.glb',
} as const;

export type ProductShape = 'box' | 'bottle' | 'jar' | 'bag';

const BOTTLE_RE = /(oil|soda|coffee|brew|shampoo|detergent|cleaner|wash|flask|bottle|juice|water|milk|sauce)/;
const JAR_RE = /(jar|honey|jam|spread)/;
const BAG_RE = /(chips|rice|bundle|flour|sugar|bag|crisps|snack)/;

/** Choose a packaging shape from the product name (falls back to the zone). */
export function pickProductShape(name?: string, zoneId?: ZoneId): ProductShape {
  const n = (name ?? '').toLowerCase();
  if (n) {
    if (BOTTLE_RE.test(n)) return 'bottle';
    if (JAR_RE.test(n)) return 'jar';
    if (BAG_RE.test(n)) return 'bag';
    return 'box';
  }
  return zoneId === 'snacks_beverages' || zoneId === 'personal_care' || zoneId === 'household'
    ? 'bottle'
    : 'box';
}

export interface KitPart {
  key: string;
  matName: string;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

/** Flattens a GLB into (geometry, material) parts that can be instanced or tinted. */
export function useKitParts(url: string): KitPart[] {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    scene.updateMatrixWorld(true);
    const parts: KitPart[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrixWorld);
      const material = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material;
      parts.push({ key: mesh.uuid, matName: material.name, geometry, material });
    });
    return parts;
  }, [scene]);
}

const tintCache = new Map<string, THREE.Material>();

/** Shared tinted copy of a kit material (one per base material + colour + hover state). */
export function getTintedMaterial(base: THREE.Material, color: string, glow = false): THREE.Material {
  const key = `${base.uuid}|${color}|${glow ? 1 : 0}`;
  let mat = tintCache.get(key);
  if (!mat) {
    const m = base.clone() as THREE.MeshStandardMaterial;
    m.color.set(color);
    if (glow) {
      m.emissive.set('#10b981');
      m.emissiveIntensity = 0.5;
    }
    mat = m;
    tintCache.set(key, mat);
  }
  return mat;
}

interface AssetBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

/**
 * Shows the primitive fallback while a model loads, and keeps showing it if the model
 * fails to load, so a missing GLB never takes down the whole scene.
 */
export class AssetBoundary extends Component<AssetBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[assets] model failed to load, using primitive fallback', error);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return <Suspense fallback={this.props.fallback}>{this.props.children}</Suspense>;
  }
}

/** Renders a whole GLB as-is (shared geometry & materials across clones). */
export function StaticGltf({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);
  return <primitive object={cloned} />;
}

if (typeof window !== 'undefined') {
  Object.values(MODEL_URLS).forEach((url) => useGLTF.preload(url));
}
