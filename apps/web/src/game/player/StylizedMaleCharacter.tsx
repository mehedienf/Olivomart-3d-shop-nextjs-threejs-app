'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ShoppingBasketMesh } from '../environment/ShoppingBasketMesh';
import { ProductPackageMesh } from '../environment/ProductPackageMesh';
import type { CarryMode } from '@/stores/useGameStore';
import { useShopStore } from '@/stores/useShopStore';

interface StylizedMaleCharacterProps {
  visible: boolean;
  carryMode: CarryMode;
  speedRef: React.MutableRefObject<number>;
}

/**
 * Lightweight, fully articulated stylized 3D male shopper character (~1.74m tall).
 * Features layered casual jacket + tee, stylized hair/face, crossbody sling bag,
 * sneakers, shopping basket carrying & wheeled cart pushing poses, and animations.
 */
export function StylizedMaleCharacter({
  visible,
  carryMode,
  speedRef,
}: StylizedMaleCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);

  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);

  const phaseRef = useRef(0);
  const heldProduct = useShopStore((s) => s.heldProduct);
  const grabbedProduct = useShopStore((s) => s.grabbedProduct);
  const cartVisualItems = useShopStore((s) => s.cartVisualItems);
  const handProduct = heldProduct?.product ?? grabbedProduct?.product ?? null;

  useFrame((_, delta) => {
    if (!visible) return;

    const speed = speedRef.current;
    const isMoving = speed > 0.25;
    const isRunning = speed > 5.8;

    const cadence = isMoving ? speed * 2.05 : 1.9;
    phaseRef.current += delta * cadence;
    const t = phaseRef.current;

    const swingAmp = isMoving ? Math.min(0.88, speed * 0.105) : 0.025;
    const legSwing = Math.sin(t) * swingAmp;
    const armSwing = Math.sin(t) * (swingAmp * 0.85);
    const bob = isMoving
      ? Math.abs(Math.sin(t)) * (isRunning ? 0.065 : 0.038)
      : Math.sin(t) * 0.01;

    if (rootRef.current) {
      rootRef.current.position.y = bob;
    }

    if (torsoRef.current) {
      // Slight forward lean while running + subtle counter-twist while walking
      const targetLean = isRunning ? -0.14 : isMoving ? -0.05 : 0;
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        targetLean,
        Math.min(1, delta * 10),
      );
      torsoRef.current.rotation.y = isMoving ? Math.sin(t) * 0.07 : 0;
    }

    if (headRef.current) {
      headRef.current.rotation.y = isMoving ? -Math.sin(t) * 0.05 : Math.sin(t * 0.5) * 0.04;
      headRef.current.rotation.x = isRunning ? 0.1 : 0;
    }

    // Arms + elbow bend for grabbing, cart pushing, basket carrying, or free walking
    const pushingCart = carryMode === 'cart';
    const holdingBasket = carryMode === 'basket';
    const shopState = useShopStore.getState();
    const grabActive = Boolean(shopState.heldProduct || shopState.grabbedProduct);

    if (leftArmRef.current && rightArmRef.current) {
      if (grabActive) {
        leftArmRef.current.rotation.x = 1.25;
        rightArmRef.current.rotation.x = pushingCart ? 0.72 : holdingBasket ? 0.08 : -armSwing;
        rightArmRef.current.rotation.z = holdingBasket ? 0.16 : 0;
      } else if (pushingCart) {
        leftArmRef.current.rotation.x = 0.72;
        rightArmRef.current.rotation.x = 0.72;
        rightArmRef.current.rotation.z = 0;
      } else {
        leftArmRef.current.rotation.x = armSwing;
        rightArmRef.current.rotation.x = holdingBasket ? -armSwing * 0.22 + 0.08 : -armSwing;
        rightArmRef.current.rotation.z = holdingBasket ? 0.16 : 0;
      }
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      if (grabActive) {
        leftForearmRef.current.rotation.x = 0.38;
        rightForearmRef.current.rotation.x = pushingCart ? 0.24 : 0.18;
      } else if (pushingCart) {
        leftForearmRef.current.rotation.x = 0.24;
        rightForearmRef.current.rotation.x = 0.24;
      } else {
        const baseElbow = isRunning ? 0.72 : isMoving ? 0.28 : 0.08;
        leftForearmRef.current.rotation.x = Math.max(0.05, baseElbow + Math.max(0, armSwing) * 0.55);
        rightForearmRef.current.rotation.x = holdingBasket
          ? 0.18
          : Math.max(0.05, baseElbow + Math.max(0, -armSwing) * 0.55);
      }
    }

    // Legs + knee bend
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -legSwing;
      rightLegRef.current.rotation.x = legSwing;
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = isMoving ? -Math.max(0, Math.sin(t + 0.6)) * (isRunning ? 0.85 : 0.45) : 0;
      rightShinRef.current.rotation.x = isMoving ? -Math.max(0, Math.sin(t + Math.PI + 0.6)) * (isRunning ? 0.85 : 0.45) : 0;
    }
  });

  const skinColor = '#f1c29b';
  const hairColor = '#1f1b18';
  const jacketColor = '#0f766e';
  const teeColor = '#f8fafc';
  const pantsColor = '#1e293b';
  const shoePrimary = '#f8fafc';
  const shoeAccent = '#10b981';

  return (
    <group ref={rootRef} visible={visible}>
      {/* Upper Body Group (pivots at waist Y=0.84) */}
      <group ref={torsoRef} position={[0, 0.84, 0]}>
        {/* Waist & Belt */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.39, 0.1, 0.23]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.02, -0.118]}>
          <boxGeometry args={[0.07, 0.06, 0.02]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Inner White T-Shirt Torso */}
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.38, 0.5, 0.22]} />
          <meshStandardMaterial color={teeColor} roughness={0.7} />
        </mesh>

        {/* Open Casual Jacket (Left & Right Front Panels + Back) */}
        <mesh position={[-0.135, 0.3, -0.015]} castShadow>
          <boxGeometry args={[0.16, 0.51, 0.24]} />
          <meshStandardMaterial color={jacketColor} roughness={0.55} />
        </mesh>
        <mesh position={[0.135, 0.3, -0.015]} castShadow>
          <boxGeometry args={[0.16, 0.51, 0.24]} />
          <meshStandardMaterial color={jacketColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.3, 0.055]} castShadow>
          <boxGeometry args={[0.43, 0.51, 0.14]} />
          <meshStandardMaterial color={jacketColor} roughness={0.55} />
        </mesh>

        {/* Jacket Collar */}
        <mesh position={[0, 0.55, 0.02]} castShadow>
          <cylinderGeometry args={[0.125, 0.14, 0.07, 12]} />
          <meshStandardMaterial color="#115e59" roughness={0.5} />
        </mesh>

        {/* Compact Crossbody Backpack / Shopper Sling on Back */}
        <mesh position={[0, 0.31, 0.165]} castShadow>
          <boxGeometry args={[0.28, 0.36, 0.1]} />
          <meshStandardMaterial color="#334155" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.39, 0.218]}>
          <boxGeometry args={[0.22, 0.04, 0.02]} />
          <meshStandardMaterial color={shoeAccent} roughness={0.4} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.61, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.078, 0.1, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.65} />
        </mesh>

        {/* Head & Stylized Hair */}
        <group ref={headRef} position={[0, 0.77, 0]}>
          {/* Head Base */}
          <mesh castShadow>
            <sphereGeometry args={[0.165, 18, 18]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
          {/* Jawline / Chin softness */}
          <mesh position={[0, -0.065, -0.02]} castShadow>
            <boxGeometry args={[0.2, 0.12, 0.2]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.165, -0.01, 0.01]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} />
          </mesh>
          <mesh position={[0.165, -0.01, 0.01]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} />
          </mesh>
          {/* Styled Hair Crown */}
          <mesh position={[0, 0.055, 0.02]} castShadow>
            <sphereGeometry args={[0.175, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
          {/* Front Swept Hair Quiff */}
          <mesh position={[0.015, 0.145, -0.085]} rotation={[0.25, 0, -0.12]} castShadow>
            <boxGeometry args={[0.22, 0.08, 0.14]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
          {/* Back Hair Fade */}
          <mesh position={[0, 0.01, 0.095]} castShadow>
            <boxGeometry args={[0.26, 0.18, 0.12]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>

          {/* Eyes (facing -Z) */}
          <mesh position={[-0.055, 0.01, -0.148]}>
            <sphereGeometry args={[0.024, 10, 10]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-0.055, 0.01, -0.165]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.055, 0.01, -0.148]}>
            <sphereGeometry args={[0.024, 10, 10]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.055, 0.01, -0.165]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>

          {/* Eyebrows */}
          <mesh position={[-0.055, 0.052, -0.155]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.055, 0.014, 0.015]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>
          <mesh position={[0.055, 0.052, -0.155]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.055, 0.014, 0.015]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>

          {/* Subtle Nose */}
          <mesh position={[0, -0.015, -0.165]}>
            <boxGeometry args={[0.022, 0.036, 0.024]} />
            <meshStandardMaterial color="#e5b087" roughness={0.65} />
          </mesh>
        </group>

        {/* Left Arm (Shoulder at X=-0.27, Y=0.49) */}
        <group ref={leftArmRef} position={[-0.275, 0.49, 0]}>
          {/* Shoulder Cap & Upper Sleeve */}
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.16, 8, 12]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          {/* Forearm & Hand */}
          <group ref={leftForearmRef} position={[0, -0.25, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.055, 0.15, 8, 10]} />
              <meshStandardMaterial color={jacketColor} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.24, 0]} castShadow>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.65} />
            </mesh>
            {handProduct ? (
              <group position={[0, -0.32, -0.05]}>
                <ProductPackageMesh
                  boxColor={handProduct.boxColor}
                  zoneId={handProduct.zoneId}
              name={handProduct.name}
                  scale={0.65}
                />
              </group>
            ) : null}
          </group>
        </group>

        {/* Right Arm (Shoulder at X=+0.27, Y=0.49) */}
        <group ref={rightArmRef} position={[0.275, 0.49, 0]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.16, 8, 12]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.25, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.055, 0.15, 8, 10]} />
              <meshStandardMaterial color={jacketColor} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.24, 0]} castShadow>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.65} />
            </mesh>
            {carryMode === 'basket' ? (
              <group position={[0.05, -0.25, -0.02]} rotation={[-0.18, 0, -0.16]}>
                <ShoppingBasketMesh handlesUp scale={0.92} items={cartVisualItems} />
              </group>
            ) : null}
          </group>
        </group>
      </group>

      {/* Left Leg (Hip at Y=0.80) */}
      <group ref={leftLegRef} position={[-0.11, 0.8, 0]}>
        {/* Thigh */}
        <mesh position={[0, -0.18, 0]} castShadow>
          <capsuleGeometry args={[0.082, 0.24, 8, 12]} />
          <meshStandardMaterial color={pantsColor} roughness={0.72} />
        </mesh>
        {/* Shin + Sneaker */}
        <group ref={leftShinRef} position={[0, -0.38, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.22, 8, 12]} />
            <meshStandardMaterial color={pantsColor} roughness={0.72} />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.36, -0.04]} castShadow>
            <boxGeometry args={[0.14, 0.1, 0.26]} />
            <meshStandardMaterial color={shoePrimary} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.405, -0.04]}>
            <boxGeometry args={[0.146, 0.03, 0.27]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.35, -0.05]}>
            <boxGeometry args={[0.144, 0.025, 0.14]} />
            <meshStandardMaterial color={shoeAccent} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Right Leg (Hip at Y=0.80) */}
      <group ref={rightLegRef} position={[0.11, 0.8, 0]}>
        <mesh position={[0, -0.18, 0]} castShadow>
          <capsuleGeometry args={[0.082, 0.24, 8, 12]} />
          <meshStandardMaterial color={pantsColor} roughness={0.72} />
        </mesh>
        <group ref={rightShinRef} position={[0, -0.38, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.22, 8, 12]} />
            <meshStandardMaterial color={pantsColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.36, -0.04]} castShadow>
            <boxGeometry args={[0.14, 0.1, 0.26]} />
            <meshStandardMaterial color={shoePrimary} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.405, -0.04]}>
            <boxGeometry args={[0.146, 0.03, 0.27]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.35, -0.05]}>
            <boxGeometry args={[0.144, 0.025, 0.14]} />
            <meshStandardMaterial color={shoeAccent} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
