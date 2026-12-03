'use client';

import { useMemo, useRef, useLayoutEffect } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import type { ProductDto } from '@3dshop/shared';
import type { ShelfPlacement } from '../config/supermarketLayout';
import { useShopStore } from '@/stores/useShopStore';

interface ShelfUnitProps {
  shelf: ShelfPlacement;
}

const TIER_HEIGHTS = [0.35, 0.92, 1.48, 2.04];

interface InteractiveSlot {
  slotKey: string;
  product: ProductDto;
  position: [number, number, number];
  size: [number, number, number];
}

/**
 * Reusable modular supermarket gondola shelf unit.
 * Dynamically populates reachable eye-level slots with real MongoDB products
 * (raycastable, highlightable, and grabbable), while keeping background stock
 * rendered via a single lightweight InstancedMesh.
 */
export function ShelfUnit({ shelf }: ShelfUnitProps) {
  const productsRef = useRef<THREE.InstancedMesh>(null);
  const { length, width, height, accentColor, productPalette } = shelf;

  const sceneShelf = useShopStore((s) => s.shelvesById[shelf.id]);
  const zoneProducts = useShopStore((s) => s.productsByZone[shelf.zoneId]);
  const hoveredSlotKey = useShopStore((s) => s.hoveredProduct?.slotKey ?? null);
  const pickedSlotKeys = useShopStore((s) => s.pickedSlotKeys);

  // Resolve dynamic products for this shelf from MongoDB scene or zone catalog
  const dynamicProducts = useMemo<ProductDto[]>(() => {
    if (sceneShelf?.slots?.length) {
      const fromScene = sceneShelf.slots
        .map((s) => s.product)
        .filter((p): p is ProductDto => Boolean(p));
      if (fromScene.length > 0) return fromScene;
    }
    return zoneProducts ?? [];
  }, [sceneShelf, zoneProducts]);

  // Build interactive product placements on reachable tiers (tiers 1 & 2)
  const interactiveSlots = useMemo<InteractiveSlot[]>(() => {
    if (dynamicProducts.length === 0) return [];
    const slots: InteractiveSlot[] = [];
    const columns = Math.min(4, Math.max(2, Math.floor(length / 2.6)));
    const startZ = -length / 2 + 1.4;
    const stepZ = columns > 1 ? (length - 2.8) / (columns - 1) : 0;
    const reachableTiers = [1, 2];

    let productIdx = 0;
    for (const tierIdx of reachableTiers) {
      const tierY = TIER_HEIGHTS[tierIdx] ?? 1.2;
      if (tierY > height - 0.3) continue;
      for (let col = 0; col < columns; col++) {
        const z = startZ + col * stepZ;
        for (const side of [-1, 1] as const) {
          const product = dynamicProducts[productIdx % dynamicProducts.length]!;
          productIdx++;
          const boxH = 0.34;
          const boxW = 0.3;
          const boxD = 0.24;
          slots.push({
            slotKey: `${shelf.id}-t${tierIdx}-c${col}-s${side}`,
            product,
            position: [side * (width * 0.29), tierY + 0.04 + boxH / 2, z],
            size: [boxD, boxH, boxW],
          });
        }
      }
    }
    return slots;
  }, [dynamicProducts, height, length, shelf.id, width]);

  // Decorative background instanced stock (skips tiers 1 & 2 if dynamic products are loaded)
  const fillerSlots = useMemo(() => {
    const items: Array<{
      x: number;
      y: number;
      z: number;
      sx: number;
      sy: number;
      sz: number;
      colorHex: string;
    }> = [];

    const hasDynamic = dynamicProducts.length > 0;
    const columns = Math.max(4, Math.floor(length / 0.88));
    const startZ = -length / 2 + 0.65;
    const stepZ = (length - 1.3) / Math.max(1, columns - 1);

    TIER_HEIGHTS.forEach((tierY, tierIndex) => {
      if (tierY > height - 0.25) return;
      // Leave eye-level tiers clean for real interactive DB products when online
      if (hasDynamic && (tierIndex === 1 || tierIndex === 2)) return;

      for (let col = 0; col < columns; col++) {
        const z = startZ + col * stepZ;
        for (const side of [-1, 1]) {
          const seed = (tierIndex * 31 + col * 17 + (side > 0 ? 7 : 3)) % 11;
          const boxH = 0.26 + (seed % 3) * 0.05;
          const boxW = 0.28 + (seed % 2) * 0.07;
          const boxD = 0.24 + (seed % 3) * 0.04;
          const colorHex =
            productPalette[(tierIndex + col + (side > 0 ? 1 : 0)) % productPalette.length] ??
            '#94a3b8';

          items.push({
            x: side * (width * 0.27),
            y: tierY + 0.04 + boxH / 2,
            z,
            sx: boxD,
            sy: boxH,
            sz: boxW,
            colorHex,
          });
        }
      }
    });

    return items;
  }, [dynamicProducts.length, length, width, height, productPalette]);

  useLayoutEffect(() => {
    const mesh = productsRef.current;
    if (!mesh || fillerSlots.length === 0) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    fillerSlots.forEach((slot, idx) => {
      dummy.position.set(slot.x, slot.y, slot.z);
      dummy.scale.set(slot.sx, slot.sy, slot.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);

      color.set(slot.colorHex);
      mesh.setColorAt(idx, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [fillerSlots]);

  return (
    <group position={shelf.position} rotation={[0, shelf.rotationY, 0]}>
      {/* Physics Collider for the entire gondola */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[width / 2, height / 2, length / 2]} position={[0, height / 2, 0]} />

        {/* Central Backboard */}
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, height, length - 0.1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>

        {/* Base Plinth */}
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, 0.32, length]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>

        {/* Shelf Tiers */}
        {TIER_HEIGHTS.map((tierY) =>
          tierY <= height - 0.25 ? (
            <group key={tierY} position={[0, tierY, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[width - 0.06, 0.06, length - 0.08]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.45} metalness={0.15} />
              </mesh>
              <mesh position={[width / 2 - 0.02, 0, 0]}>
                <boxGeometry args={[0.02, 0.055, length - 0.08]} />
                <meshStandardMaterial color={accentColor} roughness={0.4} />
              </mesh>
              <mesh position={[-width / 2 + 0.02, 0, 0]}>
                <boxGeometry args={[0.02, 0.055, length - 0.08]} />
                <meshStandardMaterial color={accentColor} roughness={0.4} />
              </mesh>
            </group>
          ) : null,
        )}

        {/* Endcap Panels & Aisle Number Markers */}
        {[-length / 2, length / 2].map((endZ, idx) => (
          <group key={endZ} position={[0, height / 2, endZ]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[width, height, 0.08]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} />
            </mesh>
            <mesh position={[0, height / 2 - 0.2, idx === 0 ? -0.05 : 0.05]}>
              <boxGeometry args={[width * 0.72, 0.34, 0.03]} />
              <meshStandardMaterial color={accentColor} />
            </mesh>
            <Text
              position={[0, height / 2 - 0.2, idx === 0 ? -0.07 : 0.07]}
              rotation={[0, idx === 0 ? Math.PI : 0, 0]}
              fontSize={0.22}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
              fontWeight={700}
            >
              {shelf.aisleCode}
            </Text>
          </group>
        ))}
      </RigidBody>

      {/* Dynamic Interactive MongoDB Products (realistic bottles & labeled retail boxes) */}
      {interactiveSlots.map((slot) => {
        if (pickedSlotKeys[slot.slotKey]) return null;
        const isHovered = hoveredSlotKey === slot.slotKey;
        const isBottle =
          slot.product.zoneId === 'snacks_beverages' ||
          slot.product.zoneId === 'personal_care' ||
          slot.product.zoneId === 'household';
        const userData = {
          interactiveProduct: slot.product,
          slotKey: slot.slotKey,
        };

        return (
          <group
            key={slot.slotKey}
            position={slot.position}
            scale={isHovered ? [1.13, 1.13, 1.13] : [1, 1, 1]}
          >
            {isBottle ? (
              <>
                {/* Main Bottle / Container Body */}
                <mesh castShadow userData={userData}>
                  <cylinderGeometry args={[0.095, 0.1, 0.3, 14]} />
                  <meshStandardMaterial
                    color={slot.product.boxColor}
                    emissive={isHovered ? '#10b981' : '#000000'}
                    emissiveIntensity={isHovered ? 0.5 : 0}
                    roughness={0.22}
                    metalness={0.12}
                  />
                </mesh>
                {/* Wrapped Retail Label Band */}
                <mesh position={[0, -0.01, 0]} userData={userData}>
                  <cylinderGeometry args={[0.101, 0.102, 0.13, 14]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.4} />
                </mesh>
                {/* Bottle Neck & Cap */}
                <mesh position={[0, 0.175, 0]} castShadow userData={userData}>
                  <cylinderGeometry args={[0.042, 0.052, 0.06, 12]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.35} />
                </mesh>
              </>
            ) : (
              <>
                {/* Main Glossy Retail Box */}
                <mesh castShadow userData={userData}>
                  <boxGeometry args={slot.size} />
                  <meshStandardMaterial
                    color={slot.product.boxColor}
                    emissive={isHovered ? '#10b981' : '#000000'}
                    emissiveIntensity={isHovered ? 0.5 : 0}
                    roughness={0.28}
                    metalness={0.08}
                  />
                </mesh>
                {/* Crisp Front & Back Printed Label Band */}
                <mesh position={[0, 0.01, 0]} userData={userData}>
                  <boxGeometry
                    args={[slot.size[0] + 0.006, slot.size[1] * 0.44, slot.size[2] * 0.86]}
                  />
                  <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                </mesh>
                {/* Accent Header Stripe on Box */}
                <mesh position={[0, slot.size[1] * 0.34, 0]} userData={userData}>
                  <boxGeometry
                    args={[slot.size[0] + 0.008, 0.032, slot.size[2] * 0.92]}
                  />
                  <meshStandardMaterial color="#0f172a" roughness={0.4} />
                </mesh>
              </>
            )}
          </group>
        );
      })}

      {/* Instanced Background Stock */}
      {fillerSlots.length > 0 ? (
        <instancedMesh
          key={`filler-${fillerSlots.length}`}
          ref={productsRef}
          args={[undefined, undefined, fillerSlots.length]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.45} metalness={0.08} />
        </instancedMesh>
      ) : null}
    </group>
  );
}
