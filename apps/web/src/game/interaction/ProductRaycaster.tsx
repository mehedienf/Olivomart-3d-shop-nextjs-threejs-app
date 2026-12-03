'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProductDto } from '@3dshop/shared';
import { useGameStore } from '@/stores/useGameStore';
import { useShopStore } from '@/stores/useShopStore';

const MAX_INTERACT_DISTANCE = 4.6;
const CENTER_NDC = new THREE.Vector2(0, 0);

interface ProductRaycasterProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
}

/**
 * Casts a lightweight ray from the center focus circle in both 1st-Person and 3rd-Person views
 * to detect dynamic MongoDB products on nearby shelves.
 */
function isInsidePlayerAvatar(obj: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (curr.name === 'player-avatar-root') return true;
    curr = curr.parent;
  }
  return false;
}

export function ProductRaycaster({ playerPositionRef }: ProductRaycasterProps) {
  const { camera, scene } = useThree();
  const raycasterRef = useRef(new THREE.Raycaster());
  const frameCounterRef = useRef(0);
  const hitWorldPosRef = useRef(new THREE.Vector3());

  useFrame(() => {
    const game = useGameStore.getState();
    const shop = useShopStore.getState();

    if (!game.hasStarted || shop.inspectedProduct || shop.isCartOpen) {
      if (shop.hoveredProduct) {
        shop.setHoveredProduct(null);
      }
      return;
    }

    // Throttle raycast to every 3rd frame (~20Hz) for lightweight performance
    frameCounterRef.current = (frameCounterRef.current + 1) % 3;
    if (frameCounterRef.current !== 0) return;

    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(CENTER_NDC, camera);
    raycaster.far = 11;

    const hits = raycaster.intersectObjects(scene.children, true);
    let found: { product: ProductDto; slotKey: string } | null = null;

    for (const hit of hits) {
      if (isInsidePlayerAvatar(hit.object)) continue;
      const data = hit.object.userData as {
        interactiveProduct?: ProductDto;
        slotKey?: string;
      };
      if (data?.interactiveProduct && data?.slotKey) {
        hit.object.getWorldPosition(hitWorldPosRef.current);
        const distToPlayer = hitWorldPosRef.current.distanceTo(
          playerPositionRef.current,
        );
        if (distToPlayer <= MAX_INTERACT_DISTANCE) {
          found = {
            product: data.interactiveProduct,
            slotKey: data.slotKey,
          };
        }
        break;
      }
      // Stop if ray hits an opaque shelf backboard/wall before any product
      if (hit.distance > 0.4 && hit.object instanceof THREE.Mesh) {
        break;
      }
    }

    shop.setHoveredProduct(found);
  });

  return null;
}
