'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  CHECKOUT_LANES,
  PROMO_DISPLAYS,
} from '../config/supermarketLayout';
import { useGameStore } from '@/stores/useGameStore';
import { ShoppingBasketMesh } from './ShoppingBasketMesh';
import { ShoppingCartMesh } from './ShoppingCartMesh';
import { getWoodTextures } from '../materials/pbrTextures';
import { AssetBoundary, MODEL_URLS, StaticGltf } from '../assets/kit';

const CART_BASKET_BAY_POS: [number, number, number] = [-7.2, 0, 22.0];
const CART_LOCAL_X: readonly number[] = [-1.65, -0.55, 0.55];
const BASKET_LOCAL_X = 1.75;
const BAY_FRONT_Z = CART_BASKET_BAY_POS[2] - 1.6;
const BAY_INTERACTION_RADIUS = 3.2;
const CASHIER_LANE = CHECKOUT_LANES.find((lane) => lane.hasCashier) ?? CHECKOUT_LANES[0]!;
const CASHIER_INTERACTION_RADIUS = 3.4;

interface PromoAndCheckoutProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
}

/**
 * Stylized Promotional Islands, Interactive Shopping Cart & Basket Bay, and Cashier Checkout Counters.
 */
export function PromoAndCheckout({ playerPositionRef }: PromoAndCheckoutProps) {
  const cartRingRef = useRef<THREE.Mesh>(null);
  const basketRingRef = useRef<THREE.Mesh>(null);
  const carryMode = useGameStore((s) => s.carryMode);
  const takenCartIndex = useGameStore((s) => s.takenCartIndex);
  const hasStarted = useGameStore((s) => s.hasStarted);
  const woodPbr = useMemo(() => getWoodTextures(3, 1), []);

  useFrame((state) => {
    const playerPos = playerPositionRef.current;

    // Measure distance to each of the 3 individual shopping carts
    let nearestCartIdx = 0;
    let nearestCartDist = Infinity;
    CART_LOCAL_X.forEach((localX, idx) => {
      const worldX = CART_BASKET_BAY_POS[0] + localX;
      const d = Math.hypot(playerPos.x - worldX, playerPos.z - BAY_FRONT_Z);
      if (d < nearestCartDist) {
        nearestCartDist = d;
        nearestCartIdx = idx;
      }
    });

    const basketWorldX = CART_BASKET_BAY_POS[0] + BASKET_LOCAL_X;
    const distToBaskets = Math.hypot(
      playerPos.x - basketWorldX,
      playerPos.z - BAY_FRONT_Z,
    );

    const nearCarts = hasStarted && nearestCartDist <= BAY_INTERACTION_RADIUS;
    const nearBaskets = hasStarted && distToBaskets <= BAY_INTERACTION_RADIUS;
    const inBayRange = nearCarts || nearBaskets;

    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.04;
    if (cartRingRef.current) {
      cartRingRef.current.position.x = CART_LOCAL_X[nearestCartIdx] ?? -0.55;
      cartRingRef.current.scale.set(pulse, pulse, 1);
      const mat = cartRingRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = nearCarts && nearestCartDist <= distToBaskets ? 0.85 : 0.25;
    }
    if (basketRingRef.current) {
      basketRingRef.current.scale.set(pulse, pulse, 1);
      const mat = basketRingRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = nearBaskets && distToBaskets < nearestCartDist ? 0.85 : 0.25;
    }

    const store = useGameStore.getState();
    const distToCashier = Math.hypot(
      playerPos.x - CASHIER_LANE.position[0],
      playerPos.z - CASHIER_LANE.position[2],
    );
    const nearCashier = hasStarted && distToCashier <= CASHIER_INTERACTION_RADIUS;

    if (nearCashier && !inBayRange) {
      store.setActivePrompt({
        id: 'checkout',
        label: 'Pay at Cashier (Checkout)',
        keyHint: 'E',
      });
    } else if (inBayRange) {
      if (store.carryMode !== 'none') {
        store.setActivePrompt({
          id: 'return_carrier',
          label:
            store.carryMode === 'cart'
              ? 'Return Shopping Cart'
              : 'Return Shopping Basket',
          keyHint: 'E',
        });
      } else if (nearestCartDist <= distToBaskets) {
        store.setActivePrompt({
          id: 'pick_cart',
          label: `Take Shopping Cart #${nearestCartIdx + 1}`,
          keyHint: 'E',
          cartIndex: nearestCartIdx,
        });
      } else {
        store.setActivePrompt({
          id: 'pick_basket',
          label: 'Pick up Shopping Basket',
          keyHint: 'E',
        });
      }
    } else if (
      store.activePrompt?.id === 'pick_cart' ||
      store.activePrompt?.id === 'pick_basket' ||
      store.activePrompt?.id === 'return_carrier' ||
      store.activePrompt?.id === 'checkout'
    ) {
      store.setActivePrompt(null);
    }
  });

  const basketStackCount = carryMode === 'basket' ? 3 : 4;
  return (
    <group>
      {/* Promotional Display Islands */}
      {PROMO_DISPLAYS.map((promo) => (
        <RigidBody key={promo.id} type="fixed" colliders={false} position={promo.position}>
          <CylinderCollider args={[0.7, promo.radius]} position={[0, 0.7, 0]} />
          {/* Tier 1 Base (warm wood + slate plinth) */}
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[promo.radius, promo.radius + 0.12, 0.7, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[promo.radius + 0.03, promo.radius + 0.07, 0.44, 24]} />
            <meshStandardMaterial
              map={woodPbr?.map}
              bumpMap={woodPbr?.bumpMap}
              bumpScale={0.025}
              roughness={0.58}
            />
          </mesh>
          {/* Tier 1 Accent Ring */}
          <mesh position={[0, 0.71, 0]}>
            <cylinderGeometry args={[promo.radius + 0.03, promo.radius + 0.03, 0.06, 24]} />
            <meshStandardMaterial color={promo.accentColor} emissive={promo.accentColor} emissiveIntensity={0.45} />
          </mesh>
          {/* Tier 2 Upper Pedestal */}
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[promo.radius * 0.58, promo.radius * 0.65, 0.5, 24]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.08} />
          </mesh>
          {/* Promo Display Boxes */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const angle = (i / 6) * Math.PI * 2;
            const r = promo.radius * 0.78;
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * r, 0.88, Math.sin(angle) * r]}
                rotation={[0, -angle, 0]}
                castShadow
              >
                <boxGeometry args={[0.32, 0.32, 0.32]} />
                <meshStandardMaterial color={i % 2 === 0 ? promo.accentColor : '#38bdf8'} roughness={0.4} />
              </mesh>
            );
          })}
          {/* Floating Promo Signpost */}
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.3, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} />
          </mesh>
          <mesh position={[0, 2.55, 0]} castShadow>
            <boxGeometry args={[1.9, 0.55, 0.12]} />
            <meshStandardMaterial color={promo.accentColor} />
          </mesh>
          <Text position={[0, 2.55, 0.08]} fontSize={0.22} color="#ffffff" anchorX="center" anchorY="middle" fontWeight={700}>
            {promo.title}
          </Text>
          <Text
            position={[0, 2.55, -0.08]}
            rotation={[0, Math.PI, 0]}
            fontSize={0.22}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight={700}
          >
            {promo.title}
          </Text>
        </RigidBody>
      ))}

      {/* Shopping Cart & Basket Corral near Entrance Left */}
      <group position={CART_BASKET_BAY_POS}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[2.5, 0.6, 1.4]} position={[0, 0.6, 0]} />
          {/* Cart bay rails */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[5.0, 0.08, 2.8]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
          </mesh>
          {/* 3 Individually Pickable Wheeled Shopping Carts */}
          {CART_LOCAL_X.map((cx, idx) =>
            takenCartIndex === idx ? null : (
              <group key={cx} position={[cx, 0, 0]} rotation={[0, Math.PI, 0]}>
                <ShoppingCartMesh />
              </group>
            ),
          )}
        </RigidBody>

        {/* Interactive Stack of Shopping Baskets on Right Side of the Bay */}
        <group position={[1.75, 0.08, -0.1]}>
          {Array.from({ length: basketStackCount }).map((_, idx) => (
            <group key={idx} position={[0, idx * 0.11, 0]}>
              <ShoppingBasketMesh handlesUp={false} scale={1.08} />
            </group>
          ))}
        </group>

        {/* Subtle Proximity Pickup Ring for Carts (facing inward lobby walkway) */}
        <mesh
          ref={cartRingRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[-0.6, 0.015, -1.6]}
        >
          <ringGeometry args={[0.72, 0.85, 32]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.55}
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Subtle Proximity Pickup Ring for Baskets (facing inward lobby walkway) */}
        <mesh
          ref={basketRingRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[1.75, 0.015, -1.6]}
        >
          <ringGeometry args={[0.68, 0.8, 32]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={0.6}
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Clean Double-Sided Signboard Plaque above Carts & Baskets */}
        <group position={[0, 1.85, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.9, 0.5, 0.1]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[2.92, 0.06, 0.11]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.45} />
          </mesh>
          <Text
            position={[0, 0, -0.06]}
            rotation={[0, Math.PI, 0]}
            fontSize={0.22}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight={700}
          >
            CARTS & BASKETS
          </Text>
          <Text
            position={[0, 0, 0.06]}
            fontSize={0.22}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight={700}
          >
            CARTS & BASKETS
          </Text>
        </group>
      </group>

      {/* Cashier & Checkout Lanes */}
      {CHECKOUT_LANES.map((lane) => (
        <group key={lane.id} position={lane.position}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[0.75, 0.55, 2.2]} position={[0, 0.55, 0]} />
            <AssetBoundary
              fallback={
                <>
            {/* Main Counter Body */}
            <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.34, 0.92, 4.25]} />
              <meshStandardMaterial color="#1e293b" roughness={0.42} metalness={0.15} />
            </mesh>
            {/* Brushed Stainless Top Deck & Bagging Area */}
            <mesh position={[0, 0.93, 1.35]} receiveShadow>
              <boxGeometry args={[1.28, 0.03, 1.45]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
            </mesh>
            {/* Conveyor Belt with Chrome End Rollers */}
            <mesh position={[0, 0.94, -0.65]} receiveShadow>
              <boxGeometry args={[0.76, 0.045, 2.4]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.94, -1.86]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, 0.78, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Embedded Barcode Scanner Plate with Subtle Red Laser Glow */}
            <mesh position={[0, 0.945, 0.68]}>
              <boxGeometry args={[0.38, 0.02, 0.34]} />
              <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.958, 0.68]}>
              <boxGeometry args={[0.24, 0.006, 0.02]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
            </mesh>
            {/* Tap-to-Pay Card Terminal Stand */}
            <mesh position={[-0.44, 1.04, 0.72]} rotation={[0.35, 0.3, 0]} castShadow>
              <boxGeometry args={[0.14, 0.18, 0.06]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            <mesh position={[-0.42, 1.07, 0.7]} rotation={[0.35, 0.3, 0]}>
              <planeGeometry args={[0.1, 0.08]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.65} />
            </mesh>
            {/* Accent Trim */}
            <mesh position={[-0.68, 0.84, 0]}>
              <boxGeometry args={[0.04, 0.1, 4.26]} />
              <meshStandardMaterial color="#14b8a6" emissive="#14b8a6" emissiveIntensity={0.35} />
            </mesh>
            {/* POS Touchscreen Monitor & Stand */}
            <mesh position={[0.28, 1.05, 0.95]}>
              <cylinderGeometry args={[0.025, 0.035, 0.24, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.6} />
            </mesh>
            <mesh position={[0.28, 1.24, 0.92]} rotation={[-0.18, -0.4, 0]} castShadow>
              <boxGeometry args={[0.42, 0.3, 0.05]} />
              <meshStandardMaterial color="#020617" roughness={0.3} />
            </mesh>
            <mesh position={[0.28, 1.24, 0.89]} rotation={[-0.18, -0.4, 0]}>
              <planeGeometry args={[0.36, 0.24]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.75} />
            </mesh>
                </>
              }
            >
              <StaticGltf url={MODEL_URLS.counter} />
            </AssetBoundary>
            {/* Lane Number Pole & Light */}
            <mesh position={[-0.45, 1.75, -1.8]}>
              <cylinderGeometry args={[0.04, 0.04, 1.7, 8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} />
            </mesh>
            <mesh position={[-0.45, 2.7, -1.8]}>
              <boxGeometry args={[0.6, 0.45, 0.25]} />
              <meshStandardMaterial
                color={lane.hasCashier ? '#10b981' : '#64748b'}
                emissive={lane.hasCashier ? '#10b981' : '#000000'}
                emissiveIntensity={0.4}
              />
            </mesh>
            <Text position={[-0.45, 2.7, -1.94]} rotation={[0, Math.PI, 0]} fontSize={0.26} color="#ffffff" anchorX="center" anchorY="middle" fontWeight={700}>
              {String(lane.laneNumber)}
            </Text>
          </RigidBody>

          {/* Polished OlivoMart Cashier NPC behind Lane 1 */}
          {lane.hasCashier ? (
            <group position={[1.15, 0, 0.65]} rotation={[0, -Math.PI / 2, 0]}>
              {/* Legs */}
              <mesh position={[-0.1, 0.42, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.56, 8, 10]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
              <mesh position={[0.1, 0.42, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.56, 8, 10]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
              {/* White Uniform Shirt + OlivoMart Emerald Apron */}
              <mesh position={[0, 1.1, 0]} castShadow>
                <boxGeometry args={[0.4, 0.52, 0.22]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.6} />
              </mesh>
              <mesh position={[0, 1.0, -0.115]} castShadow>
                <boxGeometry args={[0.36, 0.58, 0.025]} />
                <meshStandardMaterial color="#047857" roughness={0.55} />
              </mesh>
              {/* Nametag Badge */}
              <mesh position={[0.09, 1.22, -0.132]}>
                <boxGeometry args={[0.09, 0.04, 0.01]} />
                <meshStandardMaterial color="#f8fafc" />
              </mesh>
              {/* Arms */}
              <mesh position={[-0.25, 1.06, -0.08]} rotation={[0.45, 0, 0]} castShadow>
                <capsuleGeometry args={[0.055, 0.34, 8, 10]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.6} />
              </mesh>
              <mesh position={[0.25, 1.06, -0.08]} rotation={[0.45, 0, 0]} castShadow>
                <capsuleGeometry args={[0.055, 0.34, 8, 10]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.6} />
              </mesh>
              {/* Head, Eyes & OlivoMart Cap */}
              <mesh position={[0, 1.56, 0]} castShadow>
                <sphereGeometry args={[0.165, 16, 16]} />
                <meshStandardMaterial color="#f5cba7" roughness={0.6} />
              </mesh>
              <mesh position={[-0.05, 1.57, -0.15]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0.05, 1.57, -0.15]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 1.67, 0.01]} castShadow>
                <sphereGeometry args={[0.172, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                <meshStandardMaterial color="#065f46" roughness={0.5} />
              </mesh>
              <mesh position={[0, 1.65, -0.15]} rotation={[0.15, 0, 0]}>
                <boxGeometry args={[0.2, 0.025, 0.14]} />
                <meshStandardMaterial color="#065f46" roughness={0.5} />
              </mesh>
              {/* Floating Cashier Label */}
              <Text position={[0, 2.08, 0]} fontSize={0.2} color="#10b981" anchorX="center" anchorY="middle" fontWeight={700}>
                CASHIER
              </Text>
            </group>
          ) : null}
        </group>
      ))}
    </group>
  );
}
