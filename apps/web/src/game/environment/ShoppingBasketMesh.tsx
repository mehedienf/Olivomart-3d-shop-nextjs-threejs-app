'use client';

import type { CartVisualItem } from '@/stores/useShopStore';
import { ProductPackageMesh } from './ProductPackageMesh';

interface ShoppingBasketMeshProps {
  /** When true, handles stand upright in carrying position; when false, handles rest flat on the rim for stacking. */
  handlesUp?: boolean;
  scale?: number;
  items?: CartVisualItem[];
}

/**
 * Reusable lightweight stylized OlivoMart shopping basket.
 * Origin (0,0,0) is centered at the top handle grip when handlesUp=true,
 * or at the basket bottom center when handlesUp=false.
 */
export function ShoppingBasketMesh({
  handlesUp = false,
  scale = 1,
  items = [],
}: ShoppingBasketMeshProps) {
  const basketColor = '#10b981';
  const rimColor = '#047857';
  const handleColor = '#1e293b';

  // Offset so when carried (handlesUp=true), (0,0,0) sits right in the character's hand grip
  const bodyOffsetY = handlesUp ? -0.34 : 0;

  return (
    <group scale={[scale, scale, scale]}>
      <group position={[0, bodyOffsetY, 0]}>
        {/* Bottom Tray */}
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.035, 0.44]} />
          <meshStandardMaterial color={rimColor} roughness={0.55} />
        </mesh>

        {/* Left & Right Walls */}
        <mesh position={[-0.155, 0.125, 0]} rotation={[0, 0, 0.12]} castShadow>
          <boxGeometry args={[0.025, 0.21, 0.46]} />
          <meshStandardMaterial color={basketColor} roughness={0.45} />
        </mesh>
        <mesh position={[0.155, 0.125, 0]} rotation={[0, 0, -0.12]} castShadow>
          <boxGeometry args={[0.025, 0.21, 0.46]} />
          <meshStandardMaterial color={basketColor} roughness={0.45} />
        </mesh>

        {/* Front & Back Walls */}
        <mesh position={[0, 0.125, -0.23]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.32, 0.21, 0.025]} />
          <meshStandardMaterial color={basketColor} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.125, 0.23]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.32, 0.21, 0.025]} />
          <meshStandardMaterial color={basketColor} roughness={0.45} />
        </mesh>

        {/* Subtle White OlivoMart Accent Stripe on Sides */}
        <mesh position={[-0.169, 0.13, 0]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.008, 0.04, 0.3]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        <mesh position={[0.169, 0.13, 0]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.008, 0.04, 0.3]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>

        {/* Top Rim Frame */}
        <mesh position={[-0.17, 0.23, 0]} castShadow>
          <boxGeometry args={[0.035, 0.03, 0.5]} />
          <meshStandardMaterial color={rimColor} roughness={0.45} />
        </mesh>
        <mesh position={[0.17, 0.23, 0]} castShadow>
          <boxGeometry args={[0.035, 0.03, 0.5]} />
          <meshStandardMaterial color={rimColor} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.23, -0.245]} castShadow>
          <boxGeometry args={[0.37, 0.03, 0.035]} />
          <meshStandardMaterial color={rimColor} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.23, 0.245]} castShadow>
          <boxGeometry args={[0.37, 0.03, 0.035]} />
          <meshStandardMaterial color={rimColor} roughness={0.45} />
        </mesh>

        {/* Carrying Handle Arch */}
        {handlesUp ? (
          <group position={[0, 0.24, 0]}>
            {/* Left & Right Handle Struts */}
            <mesh position={[-0.15, 0.06, 0]} rotation={[0, 0, -0.15]}>
              <cylinderGeometry args={[0.012, 0.012, 0.13, 8]} />
              <meshStandardMaterial color={handleColor} roughness={0.4} />
            </mesh>
            <mesh position={[0.15, 0.06, 0]} rotation={[0, 0, 0.15]}>
              <cylinderGeometry args={[0.012, 0.012, 0.13, 8]} />
              <meshStandardMaterial color={handleColor} roughness={0.4} />
            </mesh>
            {/* Top Grip Bar (aligned along Z so hand grips naturally) */}
            <mesh position={[0, 0.115, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.016, 0.016, 0.29, 10]} />
              <meshStandardMaterial color={handleColor} roughness={0.35} />
            </mesh>
          </group>
        ) : (
          <group position={[0, 0.25, 0]}>
            {/* Folded handles resting on rim for stacking */}
            <mesh position={[0, 0, -0.18]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.3, 8]} />
              <meshStandardMaterial color={handleColor} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.18]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.3, 8]} />
              <meshStandardMaterial color={handleColor} roughness={0.4} />
            </mesh>
          </group>
        )}
        {/* Physical grabbed items visible inside carried basket (exact same mesh as on shelf) */}
        {handlesUp
          ? items.slice(0, 6).map((item, idx) => {
              const col = idx % 2;
              const row = Math.floor(idx / 2);
              return (
                <group
                  key={`${item.productId}-${idx}`}
                  position={[col === 0 ? -0.07 : 0.07, 0.12, -0.12 + row * 0.12]}
                  rotation={[0, idx * 0.25, 0]}
                >
                  <ProductPackageMesh
                    boxColor={item.boxColor}
                    zoneId={item.zoneId}
              name={item.name}
                    scale={0.46}
                  />
                </group>
              );
            })
          : null}
      </group>
    </group>
  );
}
