'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProductDto } from '@3dshop/shared';
import { useGameStore } from '@/stores/useGameStore';
import { isShopOverlayOpen, useShopStore } from '@/stores/useShopStore';

const MAX_INTERACT_DISTANCE = 5.6;
const CENTER_NDC = new THREE.Vector2(0, 0);

interface ProductRaycasterProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
}

function isInsidePlayerAvatar(obj: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (curr.name === 'player-avatar-root') return true;
    curr = curr.parent;
  }
  return false;
}

function findProductUserData(
  obj: THREE.Object3D,
  instanceId?: number,
): { interactiveProduct: ProductDto; slotKey: string } | null {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    const data = curr.userData as {
      interactiveProduct?: ProductDto;
      slotKey?: string;
      instanceSlots?: Array<{ product: ProductDto; slotKey: string }>;
    };
    const instanced = instanceId !== undefined ? data?.instanceSlots?.[instanceId] : undefined;
    if (instanced) {
      return { interactiveProduct: instanced.product, slotKey: instanced.slotKey };
    }
    if (data?.interactiveProduct && data?.slotKey) {
      return {
        interactiveProduct: data.interactiveProduct,
        slotKey: data.slotKey,
      };
    }
    curr = curr.parent;
  }
  return null;
}

/**
 * Casts a lightweight ray from the center focus circle in both 1st-Person and 3rd-Person views
 * to detect dynamic products on nearby shelves.
 */
export function ProductRaycaster({ playerPositionRef }: ProductRaycasterProps) {
  const { camera, scene } = useThree();
  const raycasterRef = useRef(new THREE.Raycaster());
  const frameCounterRef = useRef(0);
  const hitWorldPosRef = useRef(new THREE.Vector3());

  useFrame(() => {
    const game = useGameStore.getState();
    const shop = useShopStore.getState();

    if (!game.hasStarted || isShopOverlayOpen(shop)) {
      if (shop.hoveredProduct) {
        shop.setHoveredProduct(null);
      }
      return;
    }

    frameCounterRef.current = (frameCounterRef.current + 1) % 3;
    if (frameCounterRef.current !== 0) return;

    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(CENTER_NDC, camera);
    raycaster.far = 12;

    const hits = raycaster.intersectObjects(scene.children, true);
    let found: { product: ProductDto; slotKey: string } | null = null;

    for (const hit of hits) {
      if (isInsidePlayerAvatar(hit.object)) continue;

      const productData = findProductUserData(hit.object, hit.instanceId);
      if (productData) {
        hitWorldPosRef.current.copy(hit.point);
        const distToPlayer = hitWorldPosRef.current.distanceTo(
          playerPositionRef.current,
        );
        if (distToPlayer <= MAX_INTERACT_DISTANCE) {
          found = {
            product: productData.interactiveProduct,
            slotKey: productData.slotKey,
          };
        }
        break;
      }

      // Allow ray to pass through transparent glass/cart meshes, stop on solid walls/shelves
      if (hit.distance > 0.4 && hit.object instanceof THREE.Mesh) {
        const mat = hit.object.material;
        const isTransparent =
          !Array.isArray(mat) && Boolean(mat && 'transparent' in mat && mat.transparent);
        if (!isTransparent) {
          break;
        }
      }
    }

    shop.setHoveredProduct(found);
  });

  return null;
}
