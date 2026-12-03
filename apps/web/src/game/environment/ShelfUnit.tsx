'use client';

import { useMemo, useRef, useLayoutEffect } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import type { ShelfPlacement } from '../config/supermarketLayout';

interface ShelfUnitProps {
  shelf: ShelfPlacement;
}

const TIER_HEIGHTS = [0.35, 0.92, 1.48, 2.04];

/**
 * Reusable modular supermarket gondola shelf unit.
 * Uses a single InstancedMesh per gondola for stylized placeholder stock
 * to keep draw calls low while providing rich visual density.
 */
export function ShelfUnit({ shelf }: ShelfUnitProps) {
  const productsRef = useRef<THREE.InstancedMesh>(null);
  const { length, width, height, accentColor, productPalette } = shelf;

  const productSlots = useMemo(() => {
    const items: Array<{
      x: number;
      y: number;
      z: number;
      sx: number;
      sy: number;
      sz: number;
      colorHex: string;
    }> = [];

    const columns = Math.max(4, Math.floor(length / 0.85));
    const startZ = -length / 2 + 0.65;
    const stepZ = (length - 1.3) / Math.max(1, columns - 1);

    TIER_HEIGHTS.forEach((tierY, tierIndex) => {
      if (tierY > height - 0.25) return;
      for (let col = 0; col < columns; col++) {
        const z = startZ + col * stepZ;
        // Both sides of double-sided gondola
        for (const side of [-1, 1]) {
          const seed = (tierIndex * 31 + col * 17 + (side > 0 ? 7 : 3)) % 11;
          const boxH = 0.26 + (seed % 3) * 0.06;
          const boxW = 0.28 + (seed % 2) * 0.08;
          const boxD = 0.24 + (seed % 3) * 0.05;
          const colorHex = productPalette[(tierIndex + col + (side > 0 ? 1 : 0)) % productPalette.length] ?? '#94a3b8';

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
  }, [length, width, height, productPalette]);

  useLayoutEffect(() => {
    const mesh = productsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    productSlots.forEach((slot, idx) => {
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
  }, [productSlots]);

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
              {/* Price rails on both sides */}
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

      {/* Instanced Stylized Products */}
      <instancedMesh
        ref={productsRef}
        args={[undefined, undefined, productSlots.length]}
        castShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.45} metalness={0.08} />
      </instancedMesh>
    </group>
  );
}
