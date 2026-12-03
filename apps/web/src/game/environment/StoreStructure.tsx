'use client';

import { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  OVERHEAD_SIGNS,
  STORE_DIMENSIONS,
} from '../config/supermarketLayout';
import { GRAPHICS_PRESETS } from '../config/graphicsPresets';
import { useGameStore } from '@/stores/useGameStore';

interface StoreStructureProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
}

/**
 * Generates a subtle procedural tiled floor texture on an offscreen canvas.
 */
function createTiledFloorTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#f3f5f8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#ebeff4';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);

  // Subtle tile specular micro-border
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1;
  ctx.strokeRect(3, 3, 122, 122);
  ctx.strokeRect(131, 131, 122, 122);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(22, 24);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function StoreStructure({ playerPositionRef }: StoreStructureProps) {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const preset = GRAPHICS_PRESETS[graphicsQuality];

  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const lightPanelsRef = useRef<THREE.InstancedMesh>(null);

  const floorTexture = useMemo(() => createTiledFloorTexture(), []);

  const lightPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    const cols = graphicsQuality === 'low' ? 3 : 4;
    const rows = graphicsQuality === 'low' ? 3 : graphicsQuality === 'medium' ? 4 : 6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -15 + (c * 30) / Math.max(1, cols - 1);
        const z = -18 + (r * 36) / Math.max(1, rows - 1);
        positions.push([x, STORE_DIMENSIONS.wallHeight - 0.12, z]);
      }
    }
    return positions;
  }, [graphicsQuality]);

  useLayoutEffect(() => {
    const mesh = lightPanelsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    lightPositions.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [lightPositions]);

  // Animate automatic sliding glass entrance doors when player approaches
  useFrame((_, delta) => {
    const playerPos = playerPositionRef.current;
    const distToEntrance = Math.hypot(playerPos.x - 0, playerPos.z - STORE_DIMENSIONS.halfDepth);
    const shouldOpen = distToEntrance < 5.5;
    const targetOffset = shouldOpen ? 2.9 : 0;

    if (leftDoorRef.current && rightDoorRef.current) {
      const lerpAlpha = Math.min(1, delta * 5);
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftDoorRef.current.position.x,
        -1.6 - targetOffset,
        lerpAlpha,
      );
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightDoorRef.current.position.x,
        1.6 + targetOffset,
        lerpAlpha,
      );
    }
  });

  const { width, depth, wallHeight, halfWidth, halfDepth } = STORE_DIMENSIONS;

  return (
    <group>
      {/* Lighting */}
      <ambientLight intensity={0.65} color="#f8fafc" />
      <hemisphereLight args={['#ffffff', '#cbd5e1', 0.55]} />
      <directionalLight
        position={[14, 24, 18]}
        intensity={1.1}
        color="#fffbeb"
        castShadow={preset.shadows}
        shadow-mapSize-width={preset.shadowMapSize}
        shadow-mapSize-height={preset.shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={75}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-bias={-0.0005}
      />

      {/* Main Indoor Floor + Extended Ground Collider covering Sidewalk & Road */}
      <RigidBody type="fixed" colliders={false} friction={1}>
        <CuboidCollider args={[48, 0.25, 38]} position={[0, -0.25, 12]} />
        {/* Store interior polished porcelain tiled floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[width, depth]} />
          <meshStandardMaterial
            map={floorTexture ?? undefined}
            color={floorTexture ? '#ffffff' : '#eef2f6'}
            roughness={0.24}
            metalness={0.08}
          />
        </mesh>

        {/* Entrance recessed rubber welcome mat with aluminum trim */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, halfDepth - 1.1]} receiveShadow>
          <planeGeometry args={[6.4, 2.5]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, halfDepth - 1.1]} receiveShadow>
          <planeGeometry args={[6.1, 2.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.95} />
        </mesh>
      </RigidBody>

      {/* Ceiling, Structural Steel Rafters & Industrial HVAC Ducts */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, wallHeight, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>
      {/* Cross-Store Structural Steel Rafters */}
      {[-18, -10, -2, 6, 14, 20].map((rz) => (
        <mesh key={rz} position={[0, wallHeight - 0.18, rz]}>
          <boxGeometry args={[width - 0.6, 0.28, 0.22]} />
          <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.5} />
        </mesh>
      ))}
      {/* Brushed Aluminum HVAC Air Ducts running lengthwise */}
      {[-11, 0, 11].map((dx) => (
        <mesh key={dx} position={[dx, wallHeight - 0.42, 0]}>
          <boxGeometry args={[0.75, 0.32, depth - 2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.32} />
        </mesh>
      ))}

      {/* Instanced Ceiling LED Light Panels */}
      <instancedMesh
        ref={lightPanelsRef}
        args={[undefined, undefined, lightPositions.length]}
      >
        <boxGeometry args={[3.4, 0.08, 1.2]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#f8fafc"
          emissiveIntensity={1.25}
          roughness={0.2}
        />
      </instancedMesh>

      {/* Perimeter Walls with Physics Colliders */}
      <RigidBody type="fixed" colliders={false}>
        {/* Back wall (Z = -24) */}
        <CuboidCollider args={[width / 2, wallHeight / 2, 0.3]} position={[0, wallHeight / 2, -halfDepth]} />
        <mesh position={[0, wallHeight / 2, -halfDepth]} receiveShadow>
          <boxGeometry args={[width, wallHeight, 0.6]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.85} />
        </mesh>
        {/* Back wall accent stripe & protective baseboard */}
        <mesh position={[0, wallHeight - 0.8, -halfDepth + 0.32]}>
          <boxGeometry args={[width - 0.4, 0.35, 0.05]} />
          <meshStandardMaterial color="#0ea5e9" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.12, -halfDepth + 0.33]}>
          <boxGeometry args={[width - 0.4, 0.24, 0.06]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.2} />
        </mesh>

        {/* Left wall (X = -22) */}
        <CuboidCollider args={[0.3, wallHeight / 2, depth / 2]} position={[-halfWidth, wallHeight / 2, 0]} />
        <mesh position={[-halfWidth, wallHeight / 2, 0]} receiveShadow>
          <boxGeometry args={[0.6, wallHeight, depth]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.82} />
        </mesh>
        <mesh position={[-halfWidth + 0.32, wallHeight - 0.8, 0]}>
          <boxGeometry args={[0.05, 0.35, depth - 0.4]} />
          <meshStandardMaterial color="#22c55e" roughness={0.4} />
        </mesh>
        <mesh position={[-halfWidth + 0.33, 0.12, 0]}>
          <boxGeometry args={[0.06, 0.24, depth - 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.2} />
        </mesh>

        {/* Right wall (X = +22) */}
        <CuboidCollider args={[0.3, wallHeight / 2, depth / 2]} position={[halfWidth, wallHeight / 2, 0]} />
        <mesh position={[halfWidth, wallHeight / 2, 0]} receiveShadow>
          <boxGeometry args={[0.6, wallHeight, depth]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.82} />
        </mesh>
        <mesh position={[halfWidth - 0.32, wallHeight - 0.8, 0]}>
          <boxGeometry args={[0.05, 0.35, depth - 0.4]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.4} />
        </mesh>
        <mesh position={[halfWidth - 0.33, 0.12, 0]}>
          <boxGeometry args={[0.06, 0.24, depth - 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.2} />
        </mesh>

        {/* Front Storefront Wall Left Segment (X: -22 to -3.2) */}
        <CuboidCollider args={[9.4, wallHeight / 2, 0.3]} position={[-12.6, wallHeight / 2, halfDepth]} />
        <mesh position={[-12.6, wallHeight / 2, halfDepth]}>
          <boxGeometry args={[18.8, wallHeight, 0.5]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
        {/* Front Storefront Glass Window Left */}
        <mesh position={[-12.6, 2.2, halfDepth + 0.05]}>
          <boxGeometry args={[15.5, 3.4, 0.54]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.1} metalness={0.2} />
        </mesh>

        {/* Front Storefront Wall Right Segment (X: +3.2 to +22, with Exit archway feel) */}
        <CuboidCollider args={[9.4, wallHeight / 2, 0.3]} position={[12.6, wallHeight / 2, halfDepth]} />
        <mesh position={[12.6, wallHeight / 2, halfDepth]}>
          <boxGeometry args={[18.8, wallHeight, 0.5]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
        <mesh position={[10.2, 2.2, halfDepth + 0.05]}>
          <boxGeometry args={[11.2, 3.4, 0.54]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.1} metalness={0.2} />
        </mesh>

        {/* Overhead Entrance Header Beam */}
        <CuboidCollider args={[3.4, 1.8, 0.3]} position={[0, 5.2, halfDepth]} />
        <mesh position={[0, 5.2, halfDepth]}>
          <boxGeometry args={[6.8, 3.6, 0.6]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      </RigidBody>

      {/* Automatic Framed Sliding Glass Entrance Doors */}
      <group position={[0, 1.7, halfDepth]}>
        <group ref={leftDoorRef} position={[-1.6, 0, 0]}>
          <mesh>
            <boxGeometry args={[3.12, 3.32, 0.06]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.34} roughness={0.08} metalness={0.25} />
          </mesh>
          {/* Aluminum Door Frame */}
          <mesh position={[0, 1.64, 0]}>
            <boxGeometry args={[3.16, 0.08, 0.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, -1.62, 0]}>
            <boxGeometry args={[3.16, 0.12, 0.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[1.54, 0, 0]}>
            <boxGeometry args={[0.08, 3.36, 0.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Frosted safety stripe */}
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[3.04, 0.24, 0.07]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.45} roughness={0.4} />
          </mesh>
        </group>

        <group ref={rightDoorRef} position={[1.6, 0, 0]}>
          <mesh>
            <boxGeometry args={[3.12, 3.32, 0.06]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.34} roughness={0.08} metalness={0.25} />
          </mesh>
          <mesh position={[0, 1.64, 0]}>
            <boxGeometry args={[3.16, 0.08, 0.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, -1.62, 0]}>
            <boxGeometry args={[3.16, 0.12, 0.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[-1.54, 0, 0]}>
            <boxGeometry args={[0.08, 3.36, 0.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[3.04, 0.24, 0.07]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.45} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Exit Indicator Sign inside Right Front near Checkout */}
      <group position={[14.2, 3.7, halfDepth - 0.45]}>
        <mesh>
          <boxGeometry args={[2.6, 0.75, 0.15]} />
          <meshStandardMaterial color="#065f46" />
        </mesh>
        <Text position={[0, 0, -0.1]} rotation={[0, Math.PI, 0]} fontSize={0.34} color="#6ee7b7" anchorX="center" anchorY="middle" fontWeight={700}>
          EXIT →
        </Text>
      </group>

      {/* Entrance Safety Bollards */}
      {[-4.2, 4.2].map((bx) => (
        <RigidBody key={bx} type="fixed" colliders="hull">
          <mesh position={[bx, 0.5, halfDepth + 2.4]} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 1.0, 12]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.3} />
          </mesh>
        </RigidBody>
      ))}

      {/* Overhead Zone & Aisle Signs */}
      {OVERHEAD_SIGNS.map((sign) => (
        <group key={sign.id} position={sign.position}>
          {/* Suspension rods */}
          <mesh position={[-1.8, 1.05, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 2.1, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[1.8, 1.05, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 2.1, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Sign board */}
          <mesh castShadow>
            <boxGeometry args={[4.4, 1.05, 0.16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[4.42, 0.14, 0.18]} />
            <meshStandardMaterial color={sign.color} emissive={sign.color} emissiveIntensity={0.45} />
          </mesh>
          {/* Front & Back text */}
          <Text position={[0, 0.06, 0.1]} fontSize={0.3} color="#ffffff" anchorX="center" anchorY="middle" fontWeight={700}>
            {sign.label}
          </Text>
          <Text position={[0, -0.26, 0.1]} fontSize={0.18} color="#94a3b8" anchorX="center" anchorY="middle">
            {sign.sublabel}
          </Text>
          <Text
            position={[0, 0.06, -0.1]}
            rotation={[0, Math.PI, 0]}
            fontSize={0.3}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight={700}
          >
            {sign.label}
          </Text>
          <Text
            position={[0, -0.26, -0.1]}
            rotation={[0, Math.PI, 0]}
            fontSize={0.18}
            color="#94a3b8"
            anchorX="center"
            anchorY="middle"
          >
            {sign.sublabel}
          </Text>
        </group>
      ))}
    </group>
  );
}
