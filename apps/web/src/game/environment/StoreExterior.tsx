'use client';

import { useMemo } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { STORE_DIMENSIONS } from '../config/supermarketLayout';
import {
  getAsphaltTextures,
  getGrassTextures,
  getSidewalkTextures,
  getWoodTextures,
} from '../materials/pbrTextures';

const { halfDepth } = STORE_DIMENSIONS;

function StylizedTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Planter / Base */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.44, 1.1]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.96, 0.04, 0.96]} />
        <meshStandardMaterial color="#3f2e21" roughness={0.95} />
      </mesh>
      {/* Trunk */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 1.85, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      {/* Stylized Layered Foliage */}
      <mesh position={[0, 2.65, 0]} castShadow>
        <dodecahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial color="#15803d" roughness={0.75} />
      </mesh>
      <mesh position={[0.45, 2.3, 0.25]} castShadow>
        <dodecahedronGeometry args={[0.68, 0]} />
        <meshStandardMaterial color="#22c55e" roughness={0.75} />
      </mesh>
      <mesh position={[-0.4, 2.4, -0.2]} castShadow>
        <dodecahedronGeometry args={[0.65, 0]} />
        <meshStandardMaterial color="#16a34a" roughness={0.75} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position, faceZ = 1 }: { position: [number, number, number]; faceZ?: 1 | -1 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 0.3, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 4.8, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Lamp Arm */}
      <mesh position={[0, 4.9, faceZ * 0.55]} rotation={[faceZ * 0.15, 0, 0]}>
        <boxGeometry args={[0.08, 0.08, 1.2]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Glowing Lamp Head */}
      <mesh position={[0, 4.82, faceZ * 1.05]}>
        <boxGeometry args={[0.42, 0.12, 0.26]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.74, faceZ * 1.05]}>
        <boxGeometry args={[0.34, 0.05, 0.18]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

/**
 * Lightweight, polished exterior street, crosswalk, sidewalks, street lamps,
 * greenery, and modern architectural facade in front of OlivoMart.
 */
export function StoreExterior() {
  const asphaltPbr = useMemo(() => getAsphaltTextures(18, 2.2), []);
  const sidewalkPbr = useMemo(() => getSidewalkTextures(22, 2), []);
  const woodPbr = useMemo(() => getWoodTextures(2, 2), []);
  const grassPbr = useMemo(() => getGrassTextures(12, 12), []);

  return (
    <group>
      {/* === SIDEWALK, ROAD, CROSSWALK & OPPOSITE WALKWAY === */}
      {/* Storefront Plaza Sidewalk (Z: 24 to 30.5) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 27.25]} receiveShadow>
        <planeGeometry args={[92, 6.5]} />
        <meshStandardMaterial
          map={sidewalkPbr?.map}
          bumpMap={sidewalkPbr?.bumpMap}
          bumpScale={0.025}
          roughness={0.85}
        />
      </mesh>

      {/* Welcome Carpet Walkway from Crosswalk to Entrance Doors */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 27.25]} receiveShadow>
        <planeGeometry args={[5.4, 6.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.75, 0.006, 27.25]}>
        <planeGeometry args={[0.14, 6.4]} />
        <meshStandardMaterial color="#10b981" roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.75, 0.006, 27.25]}>
        <planeGeometry args={[0.14, 6.4]} />
        <meshStandardMaterial color="#10b981" roughness={0.5} />
      </mesh>

      {/* Raised Sidewalk Curb along Z = 30.5 */}
      <mesh position={[0, 0.05, 30.55]} receiveShadow>
        <boxGeometry args={[92, 0.12, 0.28]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>

      {/* Main Asphalt Road (Z: 30.6 to 40.6) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 35.6]} receiveShadow>
        <planeGeometry args={[92, 10.0]} />
        <meshStandardMaterial
          map={asphaltPbr?.map}
          bumpMap={asphaltPbr?.bumpMap}
          bumpScale={0.04}
          roughness={0.9}
        />
      </mesh>

      {/* Road Edge Lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 31.15]}>
        <planeGeometry args={[90, 0.14]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 40.05]}>
        <planeGeometry args={[90, 0.14]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>

      {/* Dashed Yellow Center Road Markings */}
      {[-36, -28, -20, -12, 12, 20, 28, 36].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.005, 35.6]}>
          <planeGeometry args={[4.2, 0.22]} />
          <meshStandardMaterial color="#facc15" roughness={0.65} />
        </mesh>
      ))}

      {/* Zebra Pedestrian Crosswalk leading straight to OlivoMart Entrance */}
      {[-2.2, -1.32, -0.44, 0.44, 1.32, 2.2].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.003, 35.6]}>
          <planeGeometry args={[0.52, 7.6]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
      ))}

      {/* Opposite Sidewalk & Green Park Strip (Z: 40.6 to 47) */}
      <mesh position={[0, 0.05, 40.65]} receiveShadow>
        <boxGeometry args={[92, 0.12, 0.28]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 42.6]} receiveShadow>
        <planeGeometry args={[92, 3.8]} />
        <meshStandardMaterial
          map={sidewalkPbr?.map}
          bumpMap={sidewalkPbr?.bumpMap}
          bumpScale={0.025}
          roughness={0.85}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 47.5]} receiveShadow>
        <planeGeometry args={[96, 6.2]} />
        <meshStandardMaterial
          map={grassPbr?.map}
          bumpMap={grassPbr?.bumpMap}
          bumpScale={0.04}
          roughness={0.95}
        />
      </mesh>

      {/* Side Grass Verges beyond Storefront */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-34, -0.02, 0]} receiveShadow>
        <planeGeometry args={[24, 52]} />
        <meshStandardMaterial
          map={grassPbr?.map}
          bumpMap={grassPbr?.bumpMap}
          bumpScale={0.04}
          roughness={0.95}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[34, -0.02, 0]} receiveShadow>
        <planeGeometry args={[24, 52]} />
        <meshStandardMaterial
          map={grassPbr?.map}
          bumpMap={grassPbr?.bumpMap}
          bumpScale={0.04}
          roughness={0.95}
        />
      </mesh>

      {/* === ARCHITECTURAL STOREFRONT FACADE ENHANCEMENTS === */}
      {/* Upper Modern Facade Cladding Band */}
      <mesh position={[0, 6.0, halfDepth + 0.35]} castShadow>
        <boxGeometry args={[44.4, 2.2, 0.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {/* Full-Width Glowing Emerald Roofline Accent */}
      <mesh position={[0, 7.05, halfDepth + 0.56]}>
        <boxGeometry args={[44.6, 0.18, 0.14]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.65} />
      </mesh>

      {/* Warm Wood-Tone Architectural Entrance Archway Columns */}
      {[-3.7, 3.7].map((cx) => (
        <group key={cx} position={[cx, 0, halfDepth + 0.45]}>
          <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.75, 4.8, 0.75]} />
            <meshStandardMaterial
              map={woodPbr?.map}
              bumpMap={woodPbr?.bumpMap}
              bumpScale={0.03}
              roughness={0.62}
            />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.85, 0.7, 0.85]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Extended Modern Entrance Canopy + OlivoMart Hero Sign */}
      <group position={[0, 4.65, halfDepth + 1.55]}>
        <mesh castShadow>
          <boxGeometry args={[15.5, 1.35, 2.9]} />
          <meshStandardMaterial color="#0f172a" roughness={0.38} metalness={0.2} />
        </mesh>
        {/* Warm wooden soffit underside */}
        <mesh position={[0, -0.68, 0]}>
          <boxGeometry args={[15.1, 0.08, 2.7]} />
          <meshStandardMaterial
            map={woodPbr?.map}
            bumpMap={woodPbr?.bumpMap}
            bumpScale={0.025}
            roughness={0.65}
          />
        </mesh>
        {/* Emerald LED Edge Trim */}
        <mesh position={[0, -0.71, 1.46]}>
          <boxGeometry args={[15.55, 0.12, 0.08]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.85} />
        </mesh>
        <Text
          position={[0, 0.16, 1.48]}
          fontSize={0.76}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          fontWeight={800}
        >
          OLIVOMART
        </Text>
        <Text
          position={[0, -0.34, 1.48]}
          fontSize={0.2}
          color="#6ee7b7"
          anchorX="center"
          anchorY="middle"
          fontWeight={600}
        >
          FRESH MARKET • 3D VIRTUAL SUPERMARKET
        </Text>
      </group>

      {/* Storefront Window Mullions & Feature Banners */}
      {[-17, -12.5, -8, 8, 12.5, 17].map((mx) => (
        <mesh key={mx} position={[mx, 2.2, halfDepth + 0.34]}>
          <boxGeometry args={[0.14, 3.6, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* Decorative Entrance Planter Boxes with Lush Bushes */}
      {[-5.6, 5.6].map((px) => (
        <RigidBody key={px} type="fixed" colliders={false}>
          <CuboidCollider args={[0.9, 0.5, 0.55]} position={[px, 0.5, halfDepth + 1.1]} />
          <group position={[px, 0, halfDepth + 1.1]}>
            <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.8, 0.7, 0.95]} />
              <meshStandardMaterial color="#334155" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[1.84, 0.06, 0.99]} />
              <meshStandardMaterial color="#10b981" roughness={0.4} />
            </mesh>
            <mesh position={[-0.45, 0.98, 0]} castShadow>
              <dodecahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial color="#16a34a" roughness={0.75} />
            </mesh>
            <mesh position={[0.05, 1.08, 0.05]} castShadow>
              <dodecahedronGeometry args={[0.48, 0]} />
              <meshStandardMaterial color="#22c55e" roughness={0.75} />
            </mesh>
            <mesh position={[0.5, 0.95, -0.05]} castShadow>
              <dodecahedronGeometry args={[0.38, 0]} />
              <meshStandardMaterial color="#15803d" roughness={0.75} />
            </mesh>
          </group>
        </RigidBody>
      ))}

      {/* Sidewalk Benches */}
      {[-11.5, 11.5].map((bx) => (
        <RigidBody key={bx} type="fixed" colliders={false}>
          <CuboidCollider args={[1.0, 0.4, 0.35]} position={[bx, 0.4, 28.6]} />
          <group position={[bx, 0, 28.6]}>
            <mesh position={[0, 0.45, 0]} castShadow>
              <boxGeometry args={[2.0, 0.08, 0.55]} />
              <meshStandardMaterial color="#b45309" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.78, -0.22]} rotation={[-0.15, 0, 0]} castShadow>
              <boxGeometry args={[2.0, 0.4, 0.07]} />
              <meshStandardMaterial color="#b45309" roughness={0.7} />
            </mesh>
            {[-0.8, 0.8].map((lx) => (
              <mesh key={lx} position={[lx, 0.22, 0]}>
                <boxGeometry args={[0.1, 0.44, 0.48]} />
                <meshStandardMaterial color="#1e293b" metalness={0.5} />
              </mesh>
            ))}
          </group>
        </RigidBody>
      ))}

      {/* Street Trees along Storefront & Opposite Sidewalk */}
      <StylizedTree position={[-17.5, 0, 29.2]} />
      <StylizedTree position={[17.5, 0, 29.2]} />
      <StylizedTree position={[-12, 0, 42.8]} />
      <StylizedTree position={[12, 0, 42.8]} />

      {/* Modern Street Lamps */}
      <StreetLamp position={[-7.5, 0, 29.8]} faceZ={1} />
      <StreetLamp position={[7.5, 0, 29.8]} faceZ={1} />
      <StreetLamp position={[-19.5, 0, 41.4]} faceZ={-1} />
      <StreetLamp position={[19.5, 0, 41.4]} faceZ={-1} />

      {/* Invisible Street Perimeter Colliders so player stays safely on the road/plaza */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[46, 2.5, 0.5]} position={[0, 2.5, 43.2]} />
        <CuboidCollider args={[0.5, 2.5, 11]} position={[-25, 2.5, 34]} />
        <CuboidCollider args={[0.5, 2.5, 11]} position={[25, 2.5, 34]} />
      </RigidBody>
    </group>
  );
}
