'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { CharacterGender } from '@3dshop/shared';
import { ShoppingBasketMesh } from '../environment/ShoppingBasketMesh';
import { ProductPackageMesh } from '../environment/ProductPackageMesh';
import type { CarryMode } from '@/stores/useGameStore';
import { useShopStore } from '@/stores/useShopStore';
import { Hand, HAND_POSES, type HandPose } from './Hand';

export const CHARACTER_URLS: Record<CharacterGender, string> = {
  male: '/models/character_male.glb',
  female: '/models/character_female.glb',
};

interface RigConfig {
  torsoY: number;
  shoulderX: number;
  shoulderY: number;
  headY: number;
  forearmY: number;
  hipX: number;
  hipY: number;
  shinY: number;
  handItem: [number, number, number];
  handScale: number;
  handItemScale: number;
  basketPos: [number, number, number];
  basketScale: number;
  cadence: number;
  idleCadence: number;
  swingGain: number;
  swingMax: number;
  armFactor: number;
  bobWalk: number;
  bobRun: number;
  leanRun: number;
  leanWalk: number;
  twist: number;
}

const RIGS: Record<CharacterGender, RigConfig> = {
  male: {
    torsoY: 0.84,
    shoulderX: 0.215,
    shoulderY: 0.47,
    headY: 0.75,
    forearmY: -0.25,
    hipX: 0.11,
    hipY: 0.8,
    shinY: -0.38,
    handItem: [0.07, -0.31, -0.04],
    handScale: 1,
    handItemScale: 0.65,
    basketPos: [0.05, -0.25, -0.02],
    basketScale: 0.92,
    cadence: 2.05,
    idleCadence: 1.9,
    swingGain: 0.105,
    swingMax: 0.88,
    armFactor: 0.85,
    bobWalk: 0.038,
    bobRun: 0.065,
    leanRun: -0.14,
    leanWalk: -0.05,
    twist: 0.07,
  },
  female: {
    torsoY: 0.82,
    shoulderX: 0.175,
    shoulderY: 0.43,
    headY: 0.7,
    forearmY: -0.24,
    hipX: 0.095,
    hipY: 0.78,
    shinY: -0.37,
    handItem: [0.065, -0.29, -0.04],
    handScale: 0.94,
    handItemScale: 0.62,
    basketPos: [0.05, -0.23, -0.02],
    basketScale: 0.9,
    cadence: 2.15,
    idleCadence: 1.85,
    swingGain: 0.1,
    swingMax: 0.85,
    armFactor: 0.82,
    bobWalk: 0.034,
    bobRun: 0.058,
    leanRun: -0.12,
    leanWalk: -0.04,
    twist: 0.08,
  },
};

/** One named body part from the character GLB (shared geometry/materials, cloned node). */
function Part({ root, name, mirror = false }: { root: THREE.Object3D; name: string; mirror?: boolean }) {
  const obj = useMemo(() => {
    const src = root.getObjectByName(name);
    if (!src) return null;
    const c = src.clone(true);
    c.position.set(0, 0, 0);
    c.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return c;
  }, [root, name]);
  if (!obj) return null;
  return <primitive object={obj} scale={mirror ? [-1, 1, 1] : [1, 1, 1]} />;
}

interface RealisticCharacterProps {
  gender: CharacterGender;
  visible: boolean;
  carryMode: CarryMode;
  speedRef: React.MutableRefObject<number>;
}

/**
 * Blender-sculpted shopper (see tools/blender/build_characters.py). Parts are rigid segments
 * placed at the same joint pivots the old stylized characters used, so walking, running,
 * cart pushing, basket carrying and product-grab animation behave identically.
 */
export function RealisticCharacter({ gender, visible, carryMode, speedRef }: RealisticCharacterProps) {
  const { scene } = useGLTF(CHARACTER_URLS[gender]);
  const cfg = RIGS[gender];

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
  const leftPose = useRef<HandPose>({ ...HAND_POSES.relaxed });
  const rightPose = useRef<HandPose>({ ...HAND_POSES.relaxed });

  const heldProduct = useShopStore((s) => s.heldProduct);
  const grabbedProduct = useShopStore((s) => s.grabbedProduct);
  const cartVisualItems = useShopStore((s) => s.cartVisualItems);
  const handProduct = heldProduct?.product ?? grabbedProduct?.product ?? null;

  useFrame((_, delta) => {
    if (!visible) return;
    const speed = speedRef.current;
    const isMoving = speed > 0.25;
    const isRunning = speed > 5.8;

    phaseRef.current += delta * (isMoving ? speed * cfg.cadence : cfg.idleCadence);
    const t = phaseRef.current;

    const swingAmp = isMoving ? Math.min(cfg.swingMax, speed * cfg.swingGain) : 0.024;
    const legSwing = Math.sin(t) * swingAmp;
    const armSwing = Math.sin(t) * (swingAmp * cfg.armFactor);
    const bob = isMoving
      ? Math.abs(Math.sin(t)) * (isRunning ? cfg.bobRun : cfg.bobWalk)
      : Math.sin(t) * 0.01;

    if (rootRef.current) rootRef.current.position.y = bob;

    if (torsoRef.current) {
      const targetLean = isRunning ? cfg.leanRun : isMoving ? cfg.leanWalk : 0;
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        targetLean,
        Math.min(1, delta * 10),
      );
      torsoRef.current.rotation.y = isMoving ? Math.sin(t) * cfg.twist : 0;
    }

    if (headRef.current) {
      headRef.current.rotation.y = isMoving ? -Math.sin(t) * 0.05 : Math.sin(t * 0.5) * 0.04;
      headRef.current.rotation.x = isRunning ? 0.09 : 0;
    }

    if (ponytailRef.current) {
      ponytailRef.current.rotation.z = isMoving ? Math.sin(t) * 0.14 : Math.sin(t * 0.7) * 0.03;
      ponytailRef.current.rotation.x = isRunning ? 0.35 : isMoving ? 0.18 : 0.06;
    }

    const pushingCart = carryMode === 'cart';
    const holdingBasket = carryMode === 'basket';
    const shopState = useShopStore.getState();
    const grabActive = Boolean(shopState.heldProduct || shopState.grabbedProduct);

    const idlePose = isRunning ? HAND_POSES.run : HAND_POSES.relaxed;
    if (pushingCart) {
      Object.assign(rightPose.current, HAND_POSES.gripBar);
      Object.assign(leftPose.current, grabActive ? HAND_POSES.grabProduct : HAND_POSES.gripBar);
    } else {
      Object.assign(leftPose.current, grabActive ? HAND_POSES.grabProduct : idlePose);
      Object.assign(rightPose.current, holdingBasket ? HAND_POSES.gripBasket : idlePose);
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (grabActive) {
        leftArmRef.current.rotation.x = 1.25;
        rightArmRef.current.rotation.x = pushingCart ? 0.73 : holdingBasket ? 0.08 : -armSwing;
        rightArmRef.current.rotation.z = holdingBasket ? 0.16 : 0;
      } else if (pushingCart) {
        leftArmRef.current.rotation.x = 0.73;
        rightArmRef.current.rotation.x = 0.73;
        rightArmRef.current.rotation.z = 0;
      } else {
        leftArmRef.current.rotation.x = armSwing;
        rightArmRef.current.rotation.x = holdingBasket ? -armSwing * 0.22 + 0.08 : -armSwing;
        rightArmRef.current.rotation.z = holdingBasket ? 0.16 : 0;
      }
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      if (grabActive) {
        leftForearmRef.current.rotation.x = 0.37;
        rightForearmRef.current.rotation.x = pushingCart ? 0.23 : 0.18;
      } else if (pushingCart) {
        leftForearmRef.current.rotation.x = 0.23;
        rightForearmRef.current.rotation.x = 0.23;
      } else {
        const baseElbow = isRunning ? 0.71 : isMoving ? 0.27 : 0.08;
        leftForearmRef.current.rotation.x = Math.max(0.05, baseElbow + Math.max(0, armSwing) * 0.54);
        rightForearmRef.current.rotation.x = holdingBasket
          ? 0.18
          : Math.max(0.05, baseElbow + Math.max(0, -armSwing) * 0.54);
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -legSwing;
      rightLegRef.current.rotation.x = legSwing;
    }
    const knee = isRunning ? 0.84 : 0.45;
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = isMoving ? -Math.max(0, Math.sin(t + 0.6)) * knee : 0;
      rightShinRef.current.rotation.x = isMoving ? -Math.max(0, Math.sin(t + Math.PI + 0.6)) * knee : 0;
    }
  });

  return (
    <group ref={rootRef} visible={visible}>
      <group ref={torsoRef} position={[0, cfg.torsoY, 0]}>
        <Part root={scene} name="torso" />

        <group ref={headRef} position={[0, cfg.headY, 0]}>
          <Part root={scene} name="head" />
          {gender === 'female' ? (
            <group ref={ponytailRef} position={[0, 0.035, 0.1]}>
              <Part root={scene} name="ponytail" />
            </group>
          ) : null}
        </group>

        {/* Left arm (mirrored model) */}
        <group ref={leftArmRef} position={[-cfg.shoulderX, cfg.shoulderY, 0]}>
          <Part root={scene} name="arm" mirror />
          <group ref={leftForearmRef} position={[0, cfg.forearmY, 0]}>
            <Part root={scene} name="forearm" mirror />
            <group position={[0, cfg.forearmY - 0.01, 0]}>
              <Hand root={scene} pose={leftPose} mirror scale={cfg.handScale} />
            </group>
            {handProduct ? (
              <group position={cfg.handItem}>
                <ProductPackageMesh
                  boxColor={handProduct.boxColor}
                  zoneId={handProduct.zoneId}
                  name={handProduct.name}
                  scale={cfg.handItemScale}
                />
              </group>
            ) : null}
          </group>
        </group>

        {/* Right arm */}
        <group ref={rightArmRef} position={[cfg.shoulderX, cfg.shoulderY, 0]}>
          <Part root={scene} name="arm" />
          <group ref={rightForearmRef} position={[0, cfg.forearmY, 0]}>
            <Part root={scene} name="forearm" />
            <group position={[0, cfg.forearmY - 0.01, 0]}>
              <Hand root={scene} pose={rightPose} scale={cfg.handScale} />
            </group>
            {carryMode === 'basket' ? (
              <group position={cfg.basketPos} rotation={[-0.18, 0, -0.16]}>
                <ShoppingBasketMesh handlesUp scale={cfg.basketScale} items={cartVisualItems} />
              </group>
            ) : null}
          </group>
        </group>
      </group>

      <group ref={leftLegRef} position={[-cfg.hipX, cfg.hipY, 0]}>
        <Part root={scene} name="thigh" />
        <group ref={leftShinRef} position={[0, cfg.shinY, 0]}>
          <Part root={scene} name="shin" />
        </group>
      </group>
      <group ref={rightLegRef} position={[cfg.hipX, cfg.hipY, 0]}>
        <Part root={scene} name="thigh" />
        <group ref={rightShinRef} position={[0, cfg.shinY, 0]}>
          <Part root={scene} name="shin" />
        </group>
      </group>
    </group>
  );
}

if (typeof window !== 'undefined') {
  Object.values(CHARACTER_URLS).forEach((url) => useGLTF.preload(url));
}
