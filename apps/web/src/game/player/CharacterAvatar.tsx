'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterGender } from '@3dshop/shared';
import type { CarryMode } from '@/stores/useGameStore';
import { useShopStore } from '@/stores/useShopStore';
import { StylizedMaleCharacter } from './StylizedMaleCharacter';
import { StylizedFemaleCharacter } from './StylizedFemaleCharacter';
import { RealisticCharacter } from './RealisticCharacter';
import { AssetBoundary } from '../assets/kit';
import { FpHand } from './FpHand';
import { HAND_POSES } from './Hand';
import { ShoppingCartMesh } from '../environment/ShoppingCartMesh';
import { ShoppingBasketMesh } from '../environment/ShoppingBasketMesh';
import { ProductPackageMesh } from '../environment/ProductPackageMesh';

interface CharacterAvatarProps {
  gender: CharacterGender;
  visible: boolean;
  carryMode: CarryMode;
  speedRef: React.MutableRefObject<number>;
}

function BoxHand({ skin, thumbSide }: { skin: string; thumbSide: 1 | -1 }) {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[0.085, 0.062, 0.095]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[0.048 * thumbSide, 0.012, 0.01]} rotation={[0, 0, -0.3 * thumbSide]}>
        <boxGeometry args={[0.032, 0.024, 0.055]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
    </group>
  );
}

/**
 * Modular character visual switcher.
 * Renders the full character body in Third-Person (hidden in First-Person),
 * while keeping the pushed Shopping Cart + First-Person Hands, 1P Basket,
 * and First-Person Product Grab Hand animation visible in First-Person mode.
 */
export function CharacterAvatar({
  gender,
  visible,
  carryMode,
  speedRef,
}: CharacterAvatarProps) {
  const fpCartRigRef = useRef<THREE.Group>(null);
  const fpBasketRigRef = useRef<THREE.Group>(null);
  const fpGrabHandRef = useRef<THREE.Group>(null);
  const bobPhaseRef = useRef(0);

  const heldProduct = useShopStore((s) => s.heldProduct);
  const grabbedProduct = useShopStore((s) => s.grabbedProduct);
  const cartVisualItems = useShopStore((s) => s.cartVisualItems);
  const activeHandProduct = heldProduct?.product ?? grabbedProduct?.product ?? null;

  const sleeveColor = gender === 'male' ? '#0f766e' : '#be185d';
  const skinColor = gender === 'male' ? '#f1c29b' : '#f5cba7';

  useFrame((_, delta) => {
    const speed = speedRef.current;
    const isMoving = speed > 0.25;
    bobPhaseRef.current += delta * (isMoving ? speed * 2.0 : 1.6);

    const bobY = isMoving ? Math.abs(Math.sin(bobPhaseRef.current)) * 0.016 : 0;
    const swayX = isMoving ? Math.sin(bobPhaseRef.current) * 0.01 : 0;

    if (fpCartRigRef.current) {
      fpCartRigRef.current.position.y = bobY;
      fpCartRigRef.current.position.x = swayX;
    }
    if (fpBasketRigRef.current) {
      fpBasketRigRef.current.position.y = 1.18 + bobY * 1.4;
      fpBasketRigRef.current.position.x = 0.36 + swayX;
    }

    // Smooth First-Person hand: steady hold in hand when heldProduct is active,
    // or smooth drop-into-cart arc when grabbedProduct is animating
    const shopState = useShopStore.getState();
    if (fpGrabHandRef.current) {
      if (shopState.grabbedProduct) {
        const progress = Math.min(1, (Date.now() - shopState.grabbedProduct.startedAt) / 850);
        const arc = Math.sin(progress * Math.PI);
        fpGrabHandRef.current.position.set(
          -0.22 + progress * 0.22,
          1.26 - progress * 0.34 + arc * 0.1,
          -0.66 - progress * 0.14,
        );
        fpGrabHandRef.current.rotation.x = -0.15 + progress * 0.55;
      } else if (shopState.heldProduct) {
        fpGrabHandRef.current.position.set(
          -0.24 + swayX,
          1.26 + bobY * 1.3,
          -0.62,
        );
        fpGrabHandRef.current.rotation.x = -0.08;
      }
    }
  });

  return (
    <group>
      <AssetBoundary
        fallback={
          gender === 'male' ? (
            <StylizedMaleCharacter visible={visible} carryMode={carryMode} speedRef={speedRef} />
          ) : (
            <StylizedFemaleCharacter visible={visible} carryMode={carryMode} speedRef={speedRef} />
          )
        }
      >
        <RealisticCharacter
          gender={gender}
          visible={visible}
          carryMode={carryMode}
          speedRef={speedRef}
        />
      </AssetBoundary>

      {/* Wheeled Shopping Cart (visible in BOTH 3rd-person and 1st-person, fills up with items) */}
      {carryMode === 'cart' ? (
        <group ref={fpCartRigRef}>
          <group position={[0, 0, -0.82]}>
            <ShoppingCartMesh scale={0.96} items={cartVisualItems} />
          </group>

          {/* First-Person Forearms & Hands gripping the Cart Handle */}
          {!visible ? (
            <group>
              {!activeHandProduct ? (
                <group position={[-0.2, 0.96, -0.37]}>
                  <FpHand
                    gender={gender}
                    side="left"
                    pose={HAND_POSES.gripBar}
                    position={[0, 0.035, 0.09]}
                    pitch={1.25}
                    fallback={<BoxHand skin={skinColor} thumbSide={1} />}
                  />
                  <mesh position={[-0.04, 0.06, 0.19]} rotation={[1.28, 0, -0.18]} castShadow>
                    <capsuleGeometry args={[0.044, 0.26, 8, 12]} />
                    <meshStandardMaterial color={sleeveColor} roughness={0.55} />
                  </mesh>
                </group>
              ) : null}

              <group position={[0.2, 0.96, -0.37]}>
                <FpHand
                  gender={gender}
                  side="right"
                  pose={HAND_POSES.gripBar}
                  position={[0, 0.035, 0.09]}
                  pitch={1.25}
                  fallback={<BoxHand skin={skinColor} thumbSide={-1} />}
                />
                <mesh position={[0.04, 0.06, 0.19]} rotation={[1.28, 0, 0.18]} castShadow>
                  <capsuleGeometry args={[0.044, 0.26, 8, 12]} />
                  <meshStandardMaterial color={sleeveColor} roughness={0.55} />
                </mesh>
              </group>
            </group>
          ) : null}
        </group>
      ) : null}

      {/* First-Person Basket & Hand Viewmodel (fills up with items) */}
      {!visible && carryMode === 'basket' ? (
        <group
          ref={fpBasketRigRef}
          position={[0.36, 1.18, -0.48]}
          rotation={[0.08, -0.22, 0]}
        >
          <ShoppingBasketMesh handlesUp scale={0.82} items={cartVisualItems} />
          <FpHand
            gender={gender}
            side="right"
            pose={HAND_POSES.gripBasket}
            position={[0, 0.03, 0.09]}
            pitch={1.25}
            fallback={
              <mesh position={[0, 0.01, 0]} castShadow>
                <boxGeometry args={[0.075, 0.055, 0.085]} />
                <meshStandardMaterial color={skinColor} roughness={0.6} />
              </mesh>
            }
          />
          <mesh position={[0.05, 0.08, 0.16]} rotation={[1.15, 0, 0.2]} castShadow>
            <capsuleGeometry args={[0.042, 0.22, 8, 12]} />
            <meshStandardMaterial color={sleeveColor} roughness={0.55} />
          </mesh>
        </group>
      ) : null}

      {/* First-Person Left Hand Holding the Picked Product (exact same mesh as on shelf) */}
      {!visible && activeHandProduct ? (
        <group ref={fpGrabHandRef} position={[-0.24, 1.26, -0.62]}>
          <group position={[0.04, 0.02, -0.08]}>
            <ProductPackageMesh
              boxColor={activeHandProduct.boxColor}
              zoneId={activeHandProduct.zoneId}
              name={activeHandProduct.name}
              scale={0.68}
            />
          </group>
          {/* Left Hand gripping side of product */}
          <FpHand
            gender={gender}
            side="left"
            pose={HAND_POSES.grabProduct}
            position={[-0.075, -0.025, 0.055]}
            pitch={1.15}
            fallback={
              <mesh position={[-0.06, -0.01, -0.04]} castShadow>
                <boxGeometry args={[0.075, 0.075, 0.1]} />
                <meshStandardMaterial color={skinColor} roughness={0.6} />
              </mesh>
            }
          />
          {/* Forearm Sleeve */}
          <mesh position={[-0.12, -0.06, 0.16]} rotation={[1.35, 0, -0.2]} castShadow>
            <capsuleGeometry args={[0.045, 0.26, 8, 12]} />
            <meshStandardMaterial color={sleeveColor} roughness={0.55} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}
