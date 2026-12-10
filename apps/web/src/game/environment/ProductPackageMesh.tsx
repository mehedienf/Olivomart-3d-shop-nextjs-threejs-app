'use client';

import type { ZoneId } from '@3dshop/shared';
import {
  AssetBoundary,
  MODEL_URLS,
  getTintedMaterial,
  pickProductShape,
  useKitParts,
} from '../assets/kit';

interface ProductPackageMeshProps {
  boxColor: string;
  /** Product name, used to pick the packaging shape (box, bottle, jar, bag). */
  name?: string;
  zoneId?: ZoneId;
  isHovered?: boolean;
  scale?: number;
  userData?: Record<string, unknown>;
}

/**
 * Unified lightweight 3D retail product visual used consistently across:
 * 1) Supermarket shelves
 * 2) Character's hand while picking/holding
 * 3) Inside the Shopping Cart & Shopping Basket
 *
 * Ensures a product never changes shape or packaging style when picked up or added to cart.
 */
function PrimitiveProductMesh({
  boxColor,
  zoneId,
  isHovered = false,
  scale = 1,
  userData,
}: ProductPackageMeshProps) {
  const isBottle =
    zoneId === 'snacks_beverages' ||
    zoneId === 'personal_care' ||
    zoneId === 'household';

  return (
    <group scale={[scale, scale, scale]}>
      {isBottle ? (
        <>
          {/* Bottle / Container Body */}
          <mesh castShadow userData={userData}>
            <cylinderGeometry args={[0.095, 0.1, 0.3, 14]} />
            <meshStandardMaterial
              color={boxColor}
              emissive={isHovered ? '#10b981' : '#000000'}
              emissiveIntensity={isHovered ? 0.5 : 0}
              roughness={0.22}
              metalness={0.12}
            />
          </mesh>
          {/* Wrapped Retail Label Band */}
          <mesh position={[0, -0.01, 0]} userData={userData}>
            <cylinderGeometry args={[0.101, 0.102, 0.13, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          {/* Bottle Neck & Cap */}
          <mesh position={[0, 0.175, 0]} castShadow userData={userData}>
            <cylinderGeometry args={[0.042, 0.052, 0.06, 12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} />
          </mesh>
        </>
      ) : (
        <>
          {/* Glossy Retail Box */}
          <mesh castShadow userData={userData}>
            <boxGeometry args={[0.24, 0.34, 0.3]} />
            <meshStandardMaterial
              color={boxColor}
              emissive={isHovered ? '#10b981' : '#000000'}
              emissiveIntensity={isHovered ? 0.5 : 0}
              roughness={0.28}
              metalness={0.08}
            />
          </mesh>
          {/* Printed Front & Back Label Band */}
          <mesh position={[0, 0.01, 0]} userData={userData}>
            <boxGeometry args={[0.246, 0.15, 0.258]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
          {/* Dark Top Accent Band */}
          <mesh position={[0, 0.115, 0]} userData={userData}>
            <boxGeometry args={[0.248, 0.032, 0.276]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
        </>
      )}
    </group>
  );
}

function GltfProductMesh({
  boxColor,
  name,
  zoneId,
  isHovered = false,
  scale = 1,
  userData,
}: ProductPackageMeshProps) {
  const parts = useKitParts(MODEL_URLS[pickProductShape(name, zoneId)]);
  return (
    <group scale={[scale, scale, scale]}>
      {parts.map((part) => (
        <mesh
          key={part.key}
          geometry={part.geometry}
          material={
            part.matName === 'body'
              ? getTintedMaterial(part.material, boxColor, isHovered)
              : part.material
          }
          castShadow
          userData={userData}
        />
      ))}
    </group>
  );
}

export function ProductPackageMesh(props: ProductPackageMeshProps) {
  return (
    <AssetBoundary fallback={<PrimitiveProductMesh {...props} />}>
      <GltfProductMesh {...props} />
    </AssetBoundary>
  );
}
