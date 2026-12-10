'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CarryMode } from '@/stores/useGameStore';
import { useShopStore } from '@/stores/useShopStore';
import { ShoppingBasketMesh } from '../environment/ShoppingBasketMesh';
import { ProductPackageMesh } from '../environment/ProductPackageMesh';

interface StylizedFemaleCharacterProps {
  visible: boolean;
  carryMode: CarryMode;
  speedRef: React.MutableRefObject<number>;
}

/**
 * Lightweight, realistic-proportioned articulated 3D female shopper character (~1.68m tall).
 * Features layered casual cardigan + top, sculpted face/hair with animated ponytail sway,
 * high-waisted jeans, sneakers, and natural walk/run/basket/cart poses.
 */
export function StylizedFemaleCharacter({
  visible,
  carryMode,
  speedRef,
}: StylizedFemaleCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const ponytailRef = useRef<THREE.Group>(null);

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

    const cadence = isMoving ? speed * 2.15 : 1.85;
    phaseRef.current += delta * cadence;
    const t = phaseRef.current;

    const swingAmp = isMoving ? Math.min(0.85, speed * 0.1) : 0.022;
    const legSwing = Math.sin(t) * swingAmp;
    const armSwing = Math.sin(t) * (swingAmp * 0.82);
    const bob = isMoving
      ? Math.abs(Math.sin(t)) * (isRunning ? 0.058 : 0.034)
      : Math.sin(t) * 0.009;

    if (rootRef.current) {
      rootRef.current.position.y = bob;
    }

    if (torsoRef.current) {
      const targetLean = isRunning ? -0.12 : isMoving ? -0.04 : 0;
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        targetLean,
        Math.min(1, delta * 10),
      );
      torsoRef.current.rotation.y = isMoving ? Math.sin(t) * 0.08 : 0;
    }

    if (headRef.current) {
      headRef.current.rotation.y = isMoving
        ? -Math.sin(t) * 0.05
        : Math.sin(t * 0.5) * 0.04;
      headRef.current.rotation.x = isRunning ? 0.08 : 0;
    }

    // Gentle hair ponytail bounce & sway while walking/running
    if (ponytailRef.current) {
      ponytailRef.current.rotation.z = isMoving ? Math.sin(t) * 0.14 : Math.sin(t * 0.7) * 0.03;
      ponytailRef.current.rotation.x = isRunning ? 0.35 : isMoving ? 0.18 : 0.06;
    }

    const pushingCart = carryMode === 'cart';
    const holdingBasket = carryMode === 'basket';
    const shopState = useShopStore.getState();
    const grabActive = Boolean(shopState.heldProduct || shopState.grabbedProduct);

    if (leftArmRef.current && rightArmRef.current) {
      if (grabActive) {
        leftArmRef.current.rotation.x = 1.25;
        rightArmRef.current.rotation.x = pushingCart ? 0.74 : holdingBasket ? 0.08 : -armSwing;
        rightArmRef.current.rotation.z = holdingBasket ? 0.16 : 0;
      } else if (pushingCart) {
        leftArmRef.current.rotation.x = 0.74;
        rightArmRef.current.rotation.x = 0.74;
        rightArmRef.current.rotation.z = 0;
      } else {
        leftArmRef.current.rotation.x = armSwing;
        rightArmRef.current.rotation.x = holdingBasket ? -armSwing * 0.2 + 0.08 : -armSwing;
        rightArmRef.current.rotation.z = holdingBasket ? 0.16 : 0;
      }
    }

    if (leftForearmRef.current && rightForearmRef.current) {
      if (grabActive) {
        leftForearmRef.current.rotation.x = 0.36;
        rightForearmRef.current.rotation.x = pushingCart ? 0.22 : 0.18;
      } else if (pushingCart) {
        leftForearmRef.current.rotation.x = 0.22;
        rightForearmRef.current.rotation.x = 0.22;
      } else {
        const baseElbow = isRunning ? 0.7 : isMoving ? 0.26 : 0.08;
        leftForearmRef.current.rotation.x = Math.max(0.05, baseElbow + Math.max(0, armSwing) * 0.52);
        rightForearmRef.current.rotation.x = holdingBasket
          ? 0.18
          : Math.max(0.05, baseElbow + Math.max(0, -armSwing) * 0.52);
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -legSwing;
      rightLegRef.current.rotation.x = legSwing;
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = isMoving
        ? -Math.max(0, Math.sin(t + 0.6)) * (isRunning ? 0.82 : 0.44)
        : 0;
      rightShinRef.current.rotation.x = isMoving
        ? -Math.max(0, Math.sin(t + Math.PI + 0.6)) * (isRunning ? 0.82 : 0.44)
        : 0;
    }
  });

  const skinColor = '#f5cba7';
  const hairColor = '#3b1f14';
  const cardiganColor = '#be185d';
  const cardiganTrim = '#9d174d';
  const topColor = '#fafaf9';
  const jeansColor = '#1e293b';
  const shoePrimary = '#ffffff';
  const shoeAccent = '#ec4899';

  return (
    <group ref={rootRef} visible={visible}>
      {/* Upper Body Group (pivots at natural waist Y=0.82) */}
      <group ref={torsoRef} position={[0, 0.82, 0]}>
        {/* Sculpted Waist & Belt */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.145, 0.175, 0.14, 14]} />
          <meshStandardMaterial color={jeansColor} roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.152, 0.152, 0.032, 14]} />
          <meshStandardMaterial color="#1f2937" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.08, -0.15]}>
          <boxGeometry args={[0.048, 0.038, 0.015]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Fitted Cream Inner Top */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.165, 0.14, 0.4, 14]} />
          <meshStandardMaterial color={topColor} roughness={0.68} />
        </mesh>

        {/* Styled Open Rose-Berry Cardigan / Casual Blazer (Left, Right, Back) */}
        <mesh position={[-0.125, 0.28, -0.01]} castShadow>
          <boxGeometry args={[0.13, 0.46, 0.22]} />
          <meshStandardMaterial color={cardiganColor} roughness={0.55} />
        </mesh>
        <mesh position={[0.125, 0.28, -0.01]} castShadow>
          <boxGeometry args={[0.13, 0.46, 0.22]} />
          <meshStandardMaterial color={cardiganColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.28, 0.055]} castShadow>
          <boxGeometry args={[0.37, 0.46, 0.13]} />
          <meshStandardMaterial color={cardiganColor} roughness={0.55} />
        </mesh>
        {/* Soft Blazer Collar Lapels */}
        <mesh position={[0, 0.5, 0.02]}>
          <cylinderGeometry args={[0.11, 0.13, 0.055, 12]} />
          <meshStandardMaterial color={cardiganTrim} roughness={0.5} />
        </mesh>

        {/* Chic Mini Crossbody Bag Strap & Pouch */}
        <mesh position={[0.02, 0.26, -0.118]} rotation={[0, 0, -0.68]}>
          <boxGeometry args={[0.024, 0.52, 0.014]} />
          <meshStandardMaterial color="#78350f" roughness={0.5} />
        </mesh>
        <mesh position={[-0.17, 0.05, 0.04]} castShadow>
          <boxGeometry args={[0.09, 0.17, 0.18]} />
          <meshStandardMaterial color="#92400e" roughness={0.55} />
        </mesh>

        {/* Slender Neck */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.064, 0.11, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.62} />
        </mesh>

        {/* Head, Face & Layered Hair */}
        <group ref={headRef} position={[0, 0.72, 0]}>
          {/* Smooth Contoured Head */}
          <mesh scale={[0.94, 1.04, 0.96]} castShadow>
            <sphereGeometry args={[0.155, 20, 20]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>
          {/* Ears + Subtle Gold Stud Earrings */}
          <mesh position={[-0.148, -0.01, 0.01]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
          <mesh position={[0.148, -0.01, 0.01]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
          <mesh position={[-0.152, -0.036, 0.01]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.152, -0.036, 0.01]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
          </mesh>

          {/* Hair Crown */}
          <mesh position={[0, 0.04, 0.02]} scale={[1.02, 1.04, 1.04]} castShadow>
            <sphereGeometry args={[0.162, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          {/* Side-Swept Bangs & Face-Framing Strands */}
          <mesh position={[-0.075, 0.095, -0.095]} rotation={[0.25, 0.25, 0.22]} castShadow>
            <boxGeometry args={[0.13, 0.07, 0.1]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          <mesh position={[0.075, 0.095, -0.095]} rotation={[0.25, -0.25, -0.22]} castShadow>
            <boxGeometry args={[0.13, 0.07, 0.1]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          <mesh position={[-0.135, -0.05, -0.03]} castShadow>
            <capsuleGeometry args={[0.036, 0.16, 6, 10]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          <mesh position={[0.135, -0.05, -0.03]} castShadow>
            <capsuleGeometry args={[0.036, 0.16, 6, 10]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>
          {/* Back Hair Volume */}
          <mesh position={[0, -0.01, 0.085]} castShadow>
            <sphereGeometry args={[0.135, 14, 14]} />
            <meshStandardMaterial color={hairColor} roughness={0.72} />
          </mesh>

          {/* Animated Flowing Back Ponytail */}
          <group ref={ponytailRef} position={[0, 0.02, 0.16]}>
            {/* Hair Tie Accent */}
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.042, 0.012, 8, 14]} />
              <meshStandardMaterial color={shoeAccent} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.14, 0.04]} rotation={[0.2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.062, 0.24, 8, 12]} />
              <meshStandardMaterial color={hairColor} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.32, 0.06]} rotation={[0.1, 0, 0]} castShadow>
              <coneGeometry args={[0.058, 0.16, 10]} />
              <meshStandardMaterial color={hairColor} roughness={0.72} />
            </mesh>
          </group>

          {/* Expressive Eyes (facing -Z) */}
          <mesh position={[-0.05, 0.01, -0.136]}>
            <sphereGeometry args={[0.023, 10, 10]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-0.05, 0.01, -0.153]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.05, 0.01, -0.136]}>
            <sphereGeometry args={[0.023, 10, 10]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.05, 0.01, -0.153]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>

          {/* Subtle Arched Eyebrows */}
          <mesh position={[-0.05, 0.048, -0.142]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.046, 0.01, 0.012]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>
          <mesh position={[0.05, 0.048, -0.142]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.046, 0.01, 0.012]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>

          {/* Delicate Nose & Natural Lips */}
          <mesh position={[0, -0.015, -0.152]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#eab696" roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.055, -0.144]}>
            <boxGeometry args={[0.042, 0.014, 0.014]} />
            <meshStandardMaterial color="#d9777f" roughness={0.45} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.235, 0.45, 0]}>
          <mesh position={[0, -0.11, 0]} castShadow>
            <capsuleGeometry args={[0.054, 0.16, 8, 12]} />
            <meshStandardMaterial color={cardiganColor} roughness={0.55} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.24, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.044, 0.14, 8, 10]} />
              <meshStandardMaterial color={cardiganColor} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.22, 0]} castShadow>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            {handProduct ? (
              <group position={[0, -0.3, -0.05]}>
                <ProductPackageMesh
                  boxColor={handProduct.boxColor}
                  zoneId={handProduct.zoneId}
              name={handProduct.name}
                  scale={0.62}
                />
              </group>
            ) : null}
          </group>
        </group>

        {/* Right Arm (carries shopping basket when carryMode==='basket') */}
        <group ref={rightArmRef} position={[0.235, 0.45, 0]}>
          <mesh position={[0, -0.11, 0]} castShadow>
            <capsuleGeometry args={[0.054, 0.16, 8, 12]} />
            <meshStandardMaterial color={cardiganColor} roughness={0.55} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.24, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.044, 0.14, 8, 10]} />
              <meshStandardMaterial color={cardiganColor} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.22, 0]} castShadow>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            {carryMode === 'basket' ? (
              <group position={[0.05, -0.23, -0.02]} rotation={[-0.18, 0, -0.16]}>
                <ShoppingBasketMesh handlesUp scale={0.9} items={cartVisualItems} />
              </group>
            ) : null}
          </group>
        </group>
      </group>

      {/* Left Leg (Hip at Y=0.78) */}
      <group ref={leftLegRef} position={[-0.095, 0.78, 0]}>
        <mesh position={[0, -0.18, 0]} castShadow>
          <capsuleGeometry args={[0.072, 0.24, 8, 12]} />
          <meshStandardMaterial color={jeansColor} roughness={0.7} />
        </mesh>
        <group ref={leftShinRef} position={[0, -0.37, 0]}>
          <mesh position={[0, -0.165, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.22, 8, 12]} />
            <meshStandardMaterial color={jeansColor} roughness={0.7} />
          </mesh>
          {/* Low-Top Sneaker */}
          <mesh position={[0, -0.35, -0.035]} castShadow>
            <boxGeometry args={[0.122, 0.09, 0.24]} />
            <meshStandardMaterial color={shoePrimary} roughness={0.42} />
          </mesh>
          <mesh position={[0, -0.39, -0.035]}>
            <boxGeometry args={[0.128, 0.026, 0.25]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.34, -0.045]}>
            <boxGeometry args={[0.126, 0.022, 0.13]} />
            <meshStandardMaterial color={shoeAccent} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Right Leg (Hip at Y=0.78) */}
      <group ref={rightLegRef} position={[0.095, 0.78, 0]}>
        <mesh position={[0, -0.18, 0]} castShadow>
          <capsuleGeometry args={[0.072, 0.24, 8, 12]} />
          <meshStandardMaterial color={jeansColor} roughness={0.7} />
        </mesh>
        <group ref={rightShinRef} position={[0, -0.37, 0]}>
          <mesh position={[0, -0.165, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.22, 8, 12]} />
            <meshStandardMaterial color={jeansColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.35, -0.035]} castShadow>
            <boxGeometry args={[0.122, 0.09, 0.24]} />
            <meshStandardMaterial color={shoePrimary} roughness={0.42} />
          </mesh>
          <mesh position={[0, -0.39, -0.035]}>
            <boxGeometry args={[0.128, 0.026, 0.25]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.34, -0.045]}>
            <boxGeometry args={[0.126, 0.022, 0.13]} />
            <meshStandardMaterial color={shoeAccent} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
