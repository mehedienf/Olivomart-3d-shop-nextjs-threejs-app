'use client';

import type { CartVisualItem } from '@/stores/useShopStore';
import { ProductPackageMesh } from './ProductPackageMesh';
import { AssetBoundary, MODEL_URLS, StaticGltf } from '../assets/kit';

interface ShoppingCartMeshProps {
  scale?: number;
  items?: CartVisualItem[];
}

/**
 * Transparent open-wire supermarket shopping cart with slim chrome tubular rails,
 * open see-through grid bars (sides, front, bottom, and rear tray), ergonomic
 * OlivoMart handle, 4 caster wheels, and optional visual product boxes inside.
 *
 * Orientation: front points along -Z, push handle sits at (0, 0.98, +0.46).
 */
export function ShoppingCartMesh({ scale = 1, items = [] }: ShoppingCartMeshProps) {
  const chromeColor = '#e2e8f0';
  const handleGrip = '#10b981';
  const accentDark = '#0f172a';

  return (
    <group scale={[scale, scale, scale]}>
      <AssetBoundary
        fallback={
          <>
      {/* === TOP BASKET RIM (Y = 0.92) === */}
      <mesh position={[-0.29, 0.92, -0.02]}>
        <boxGeometry args={[0.02, 0.02, 0.86]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.2} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.29, 0.92, -0.02]}>
        <boxGeometry args={[0.02, 0.02, 0.86]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.2} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.92, -0.44]}>
        <boxGeometry args={[0.6, 0.02, 0.02]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.2} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.92, 0.4]}>
        <boxGeometry args={[0.6, 0.02, 0.02]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.2} transparent opacity={0.85} />
      </mesh>

      {/* === HORIZONTAL TRANSPARENT WIRE RAILS (Y = 0.78, 0.65, 0.52) === */}
      {[0.78, 0.65, 0.52].map((y) => (
        <group key={y}>
          <mesh position={[-0.285, y, -0.02]}>
            <boxGeometry args={[0.011, 0.011, 0.84]} />
            <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.72} />
          </mesh>
          <mesh position={[0.285, y, -0.02]}>
            <boxGeometry args={[0.011, 0.011, 0.84]} />
            <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.72} />
          </mesh>
          <mesh position={[0, y, -0.435]}>
            <boxGeometry args={[0.58, 0.011, 0.011]} />
            <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.72} />
          </mesh>
        </group>
      ))}

      {/* === VERTICAL SLIM WIRE SIDE BARS === */}
      {[-0.36, -0.22, -0.08, 0.06, 0.2, 0.34].map((z) => (
        <group key={z}>
          <mesh position={[-0.285, 0.72, z]}>
            <cylinderGeometry args={[0.0055, 0.0055, 0.4, 6]} />
            <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.65} />
          </mesh>
          <mesh position={[0.285, 0.72, z]}>
            <cylinderGeometry args={[0.0055, 0.0055, 0.4, 6]} />
            <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.65} />
          </mesh>
        </group>
      ))}

      {/* === VERTICAL SLIM WIRE FRONT BARS === */}
      {[-0.2, -0.1, 0, 0.1, 0.2].map((x) => (
        <mesh key={x} position={[x, 0.72, -0.435]}>
          <cylinderGeometry args={[0.0055, 0.0055, 0.4, 6]} />
          <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.65} />
        </mesh>
      ))}

      {/* === ULTRA-LIGHT TRANSPARENT TINTED GLASS/MESH SHEEN === */}
      <mesh position={[-0.285, 0.72, -0.02]}>
        <boxGeometry args={[0.004, 0.38, 0.82]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.08} depthWrite={false} roughness={0.1} />
      </mesh>
      <mesh position={[0.285, 0.72, -0.02]}>
        <boxGeometry args={[0.004, 0.38, 0.82]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.08} depthWrite={false} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.72, -0.435]}>
        <boxGeometry args={[0.56, 0.38, 0.004]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.08} depthWrite={false} roughness={0.1} />
      </mesh>

      {/* === SEE-THROUGH WIRE BOTTOM GRID (Y = 0.52) === */}
      {[-0.2, -0.1, 0, 0.1, 0.2].map((x) => (
        <mesh key={`bt-x-${x}`} position={[x, 0.52, -0.02]}>
          <boxGeometry args={[0.01, 0.01, 0.82]} />
          <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.25} transparent opacity={0.7} />
        </mesh>
      ))}
      {[-0.32, -0.12, 0.08, 0.28].map((z) => (
        <mesh key={`bt-z-${z}`} position={[0, 0.52, z]}>
          <boxGeometry args={[0.56, 0.01, 0.01]} />
          <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.25} transparent opacity={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.515, -0.02]}>
        <boxGeometry args={[0.56, 0.006, 0.82]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* === TRANSPARENT WIRE INNER TRAY NEAR HANDLE === */}
      <mesh position={[0, 0.76, 0.27]}>
        <boxGeometry args={[0.54, 0.01, 0.22]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.76, 0.16]}>
        <boxGeometry args={[0.56, 0.012, 0.012]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.75} />
      </mesh>

      {/* === EMERALD CORNER BUMPERS === */}
      <mesh position={[-0.295, 0.92, -0.445]}>
        <boxGeometry args={[0.04, 0.04, 0.04]} />
        <meshStandardMaterial color={handleGrip} transparent opacity={0.9} roughness={0.35} />
      </mesh>
      <mesh position={[0.295, 0.92, -0.445]}>
        <boxGeometry args={[0.04, 0.04, 0.04]} />
        <meshStandardMaterial color={handleGrip} transparent opacity={0.9} roughness={0.35} />
      </mesh>

      {/* === SLIM LOWER CHASSIS FRAME === */}
      <mesh position={[-0.25, 0.17, -0.02]}>
        <boxGeometry args={[0.024, 0.024, 0.78]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.25} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.25, 0.17, -0.02]}>
        <boxGeometry args={[0.024, 0.024, 0.78]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.25} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.17, -0.39]}>
        <boxGeometry args={[0.52, 0.024, 0.024]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.25} transparent opacity={0.85} />
      </mesh>

      {/* === REAR ANGLED SUPPORT COLUMNS === */}
      <mesh position={[-0.28, 0.58, 0.41]} rotation={[0.14, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.017, 0.84, 10]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.28, 0.58, 0.41]} rotation={[0.14, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.017, 0.84, 10]} />
        <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.22} transparent opacity={0.85} />
      </mesh>

      {/* === ERGONOMIC PUSH HANDLE BAR (Y = 0.98, Z = +0.46) === */}
      <mesh position={[0, 0.98, 0.46]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, 0.62, 14]} />
        <meshStandardMaterial color={handleGrip} roughness={0.35} />
      </mesh>
      <mesh position={[-0.31, 0.98, 0.46]}>
        <sphereGeometry args={[0.026, 10, 10]} />
        <meshStandardMaterial color={accentDark} roughness={0.5} />
      </mesh>
      <mesh position={[0.31, 0.98, 0.46]}>
        <sphereGeometry args={[0.026, 10, 10]} />
        <meshStandardMaterial color={accentDark} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.985, 0.46]}>
        <boxGeometry args={[0.13, 0.038, 0.044]} />
        <meshStandardMaterial color={accentDark} roughness={0.4} />
      </mesh>

      {/* === 4 CASTER WHEELS === */}
      {[
        [-0.24, 0.075, -0.35],
        [0.24, 0.075, -0.35],
        [-0.24, 0.075, 0.34],
        [0.24, 0.075, 0.34],
      ].map((pos, idx) => (
        <group key={idx} position={pos as [number, number, number]}>
          <mesh position={[0, 0.055, 0]}>
            <boxGeometry args={[0.045, 0.06, 0.032]} />
            <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.072, 0.072, 0.038, 14]} />
            <meshStandardMaterial color={accentDark} roughness={0.8} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.032, 0.032, 0.042, 10]} />
            <meshStandardMaterial color={handleGrip} roughness={0.4} />
          </mesh>
        </group>
      ))}

          </>
        }
      >
        <StaticGltf url={MODEL_URLS.cart} />
      </AssetBoundary>

      {/* === PHYSICAL GRABBED PRODUCTS INSIDE THE CART (exact same mesh as on shelf) === */}
      {items.map((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2) % 3;
        const layer = Math.floor(idx / 6);
        const x = col === 0 ? -0.14 : 0.14;
        const z = -0.28 + row * 0.24;
        const y = 0.64 + layer * 0.22;
        return (
          <group
            key={`${item.productId}-${idx}`}
            position={[x, y, z]}
            rotation={[0, (idx * 0.35) % 0.6, 0]}
          >
            <ProductPackageMesh
              boxColor={item.boxColor}
              zoneId={item.zoneId}
              name={item.name}
              scale={0.72}
            />
          </group>
        );
      })}
    </group>
  );
}
