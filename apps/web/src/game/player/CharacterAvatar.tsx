'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterGender } from '@3dshop/shared';
import type { CarryMode } from '@/stores/useGameStore';
import { StylizedMaleCharacter } from './StylizedMaleCharacter';
import { PlaceholderCharacter } from './PlaceholderCharacter';
import { ShoppingCartMesh } from '../environment/ShoppingCartMesh';
import { ShoppingBasketMesh } from '../environment/ShoppingBasketMesh';

interface CharacterAvatarProps {
  gender: CharacterGender;
  visible: boolean;
  carryMode: CarryMode;
  speedRef: React.MutableRefObject<number>;
}

/**
 * Modular character visual switcher.
 * Renders the full character body in Third-Person (hidden in First-Person),
 * while keeping the pushed Shopping Cart + First-Person Hands (and 1P Basket)
 * cleanly visible in First-Person mode with subtle walking bob.
 */
export function CharacterAvatar({
  gender,
  visible,
  carryMode,
  speedRef,
}: CharacterAvatarProps) {
  const fpCartRigRef = useRef<THREE.Group>(null);
  const fpBasketRigRef = useRef<THREE.Group>(null);
  const bobPhaseRef = useRef(0);

  const sleeveColor = gender === 'male' ? '#0f766e' : '#ec4899';
  const skinColor = gender === 'male' ? '#f1c29b' : '#fed7aa';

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
  });

  return (
    <group>
      {gender === 'male' ? (
        <StylizedMaleCharacter
          visible={visible}
          carryMode={carryMode}
          speedRef={speedRef}
        />
      ) : (
        <PlaceholderCharacter
          gender={gender}
          visible={visible}
          carryMode={carryMode}
          speedRef={speedRef}
        />
      )}

      {/* Wheeled Shopping Cart (visible in BOTH 3rd-person and 1st-person) */}
      {carryMode === 'cart' ? (
        <group ref={fpCartRigRef}>
          <group position={[0, 0, -0.82]}>
            <ShoppingCartMesh scale={0.96} />
          </group>

          {/* First-Person Forearms & Hands gripping the Cart Handle (shown only when 3P body is hidden) */}
          {!visible ? (
            <group>
              {/* Left Arm & Hand gripping left side of handle (-0.19, 0.94, -0.38) */}
              <group position={[-0.2, 0.96, -0.37]}>
                {/* Hand + Fingers wrapped over handle */}
                <mesh castShadow>
                  <boxGeometry args={[0.085, 0.062, 0.095]} />
                  <meshStandardMaterial color={skinColor} roughness={0.6} />
                </mesh>
                {/* Thumb */}
                <mesh position={[0.048, 0.012, 0.01]} rotation={[0, 0, -0.3]}>
                  <boxGeometry args={[0.032, 0.024, 0.055]} />
                  <meshStandardMaterial color={skinColor} roughness={0.6} />
                </mesh>
                {/* Forearm extending back toward player */}
                <mesh position={[-0.04, 0.06, 0.19]} rotation={[1.28, 0, -0.18]} castShadow>
                  <capsuleGeometry args={[0.044, 0.26, 8, 12]} />
                  <meshStandardMaterial color={sleeveColor} roughness={0.55} />
                </mesh>
              </group>

              {/* Right Arm & Hand gripping right side of handle (+0.19, 0.94, -0.38) */}
              <group position={[0.2, 0.96, -0.37]}>
                <mesh castShadow>
                  <boxGeometry args={[0.085, 0.062, 0.095]} />
                  <meshStandardMaterial color={skinColor} roughness={0.6} />
                </mesh>
                <mesh position={[-0.048, 0.012, 0.01]} rotation={[0, 0, 0.3]}>
                  <boxGeometry args={[0.032, 0.024, 0.055]} />
                  <meshStandardMaterial color={skinColor} roughness={0.6} />
                </mesh>
                <mesh position={[0.04, 0.06, 0.19]} rotation={[1.28, 0, 0.18]} castShadow>
                  <capsuleGeometry args={[0.044, 0.26, 8, 12]} />
                  <meshStandardMaterial color={sleeveColor} roughness={0.55} />
                </mesh>
              </group>
            </group>
          ) : null}
        </group>
      ) : null}

      {/* First-Person Basket & Hand Viewmodel (lower-right of player view) */}
      {!visible && carryMode === 'basket' ? (
        <group
          ref={fpBasketRigRef}
          position={[0.36, 1.18, -0.48]}
          rotation={[0.08, -0.22, 0]}
        >
          <ShoppingBasketMesh handlesUp scale={0.82} />
          {/* Right Hand gripping basket handle */}
          <mesh position={[0, 0.01, 0]} castShadow>
            <boxGeometry args={[0.075, 0.055, 0.085]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>
          <mesh position={[0.05, 0.08, 0.16]} rotation={[1.15, 0, 0.2]} castShadow>
            <capsuleGeometry args={[0.042, 0.22, 8, 12]} />
            <meshStandardMaterial color={sleeveColor} roughness={0.55} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}
