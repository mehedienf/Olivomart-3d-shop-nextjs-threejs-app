'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterGender } from '@3dshop/shared';
import type { CarryMode } from '@/stores/useGameStore';
import { ShoppingBasketMesh } from '../environment/ShoppingBasketMesh';
import { ShoppingCartMesh } from '../environment/ShoppingCartMesh';

interface PlaceholderCharacterProps {
  gender: CharacterGender;
  visible: boolean;
  carryMode: CarryMode;
  speedRef: React.MutableRefObject<number>;
}

/**
 * Stylized low-poly placeholder character with gender-themed palette and
 * procedural idle/walk/run limb animations plus basket carrying & cart pushing poses.
 */
export function PlaceholderCharacter({
  gender,
  visible,
  carryMode,
  speedRef,
}: PlaceholderCharacterProps) {
  const bodyGroupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);

  const palette =
    gender === 'female'
      ? {
          shirt: '#ec4899',
          pants: '#1e293b',
          shoes: '#f8fafc',
          hair: '#451a03',
          skin: '#fed7aa',
        }
      : {
          shirt: '#2563eb',
          pants: '#334155',
          shoes: '#f8fafc',
          hair: '#1e293b',
          skin: '#fed7aa',
        };

  useFrame((_, delta) => {
    if (!visible) return;

    const speed = speedRef.current;
    const isMoving = speed > 0.25;

    if (isMoving) {
      phaseRef.current += delta * (speed * 2.1);
    } else {
      phaseRef.current += delta * 2.0;
    }

    const swingAmplitude = isMoving ? Math.min(0.85, speed * 0.1) : 0.03;
    const swing = Math.sin(phaseRef.current) * swingAmplitude;
    const bob = isMoving ? Math.abs(Math.sin(phaseRef.current)) * 0.05 : Math.sin(phaseRef.current) * 0.012;

    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.y = bob;
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (carryMode === 'cart') {
        leftArmRef.current.rotation.x = 0.85;
        rightArmRef.current.rotation.x = 0.85;
        rightArmRef.current.rotation.z = 0;
      } else {
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = carryMode === 'basket' ? -swing * 0.2 + 0.1 : -swing;
        rightArmRef.current.rotation.z = carryMode === 'basket' ? 0.16 : 0;
      }
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -swing;
      rightLegRef.current.rotation.x = swing;
    }
  });

  return (
    <group ref={bodyGroupRef} visible={visible}>
      {/* Torso */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <boxGeometry args={[gender === 'female' ? 0.42 : 0.48, 0.56, 0.26]} />
        <meshStandardMaterial color={palette.shirt} roughness={0.6} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.54, 0]} castShadow>
        <sphereGeometry args={[0.19, 16, 16]} />
        <meshStandardMaterial color={palette.skin} roughness={0.65} />
      </mesh>

      {/* Hair / Cap Accent */}
      <mesh position={[0, 1.64, 0.02]} castShadow>
        <sphereGeometry args={[0.195, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={palette.hair} roughness={0.75} />
      </mesh>

      {/* Stylized Eyes (pointing forward along -Z) */}
      <mesh position={[-0.065, 1.55, -0.165]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.065, 1.55, -0.165]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.31, 1.28, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.48, 0.14]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.49, 0]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial color={palette.skin} />
        </mesh>
        {carryMode === 'basket' ? (
          <group position={[0.06, -0.5, -0.02]} rotation={[-0.1, 0, -0.16]}>
            <ShoppingBasketMesh handlesUp scale={0.9} />
          </group>
        ) : null}
      </group>

      {/* Wheeled Shopping Cart pushed in front of character */}
      {carryMode === 'cart' ? (
        <group position={[0, 0, -0.84]}>
          <ShoppingCartMesh scale={0.96} />
        </group>
      ) : null}

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.31, 1.28, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.48, 0.14]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.49, 0]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial color={palette.skin} />
        </mesh>
        {carryMode === 'basket' ? (
          <group position={[0.06, -0.5, -0.02]} rotation={[-0.1, 0, -0.16]}>
            <ShoppingBasketMesh handlesUp scale={0.9} />
          </group>
        ) : null}
      </group>

      {/* Wheeled Shopping Cart pushed in front of character */}
      {carryMode === 'cart' ? (
        <group position={[0, 0, -0.84]}>
          <ShoppingCartMesh scale={0.96} />
        </group>
      ) : null}

      {/* Left Leg */}
      <group ref={leftLegRef} position={[-0.12, 0.76, 0]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.17, 0.64, 0.18]} />
          <meshStandardMaterial color={palette.pants} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, -0.04]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.26]} />
          <meshStandardMaterial color={palette.shoes} roughness={0.4} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={rightLegRef} position={[0.12, 0.76, 0]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.17, 0.64, 0.18]} />
          <meshStandardMaterial color={palette.pants} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, -0.04]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.26]} />
          <meshStandardMaterial color={palette.shoes} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
