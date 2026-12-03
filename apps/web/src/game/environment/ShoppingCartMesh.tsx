'use client';

interface ShoppingCartMeshProps {
  scale?: number;
}

/**
 * Clean, modern stylized supermarket shopping cart with real tubular chrome rails,
 * slatted basket bars (no ugly wireframe triangulation), ergonomic OlivoMart handle,
 * inner fold-out tray, and 4 caster wheels.
 *
 * Orientation: front points along -Z, push handle sits at (0, 0.98, +0.46).
 */
export function ShoppingCartMesh({ scale = 1 }: ShoppingCartMeshProps) {
  const chromeColor = '#cbd5e1';
  const darkMetal = '#475569';
  const handleGrip = '#10b981';
  const accentDark = '#0f172a';

  return (
    <group scale={[scale, scale, scale]}>
      {/* === BASKET TOP & BOTTOM TUBULAR RIMS === */}
      {/* Top Rim (Y = 0.92) */}
      <mesh position={[-0.29, 0.92, -0.02]} castShadow>
        <boxGeometry args={[0.026, 0.026, 0.86]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0.29, 0.92, -0.02]} castShadow>
        <boxGeometry args={[0.026, 0.026, 0.86]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.92, -0.44]} castShadow>
        <boxGeometry args={[0.6, 0.026, 0.026]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.92, 0.4]} castShadow>
        <boxGeometry args={[0.6, 0.026, 0.026]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.22} />
      </mesh>

      {/* Mid Horizontal Accent Rail (Y = 0.72) */}
      <mesh position={[-0.28, 0.72, -0.02]}>
        <boxGeometry args={[0.016, 0.016, 0.84]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0.28, 0.72, -0.02]}>
        <boxGeometry args={[0.016, 0.016, 0.84]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.72, -0.43]}>
        <boxGeometry args={[0.58, 0.016, 0.016]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Vertical Slatted Side Bars (Left & Right) */}
      {[-0.34, -0.18, -0.02, 0.14, 0.3].map((z) => (
        <group key={z}>
          <mesh position={[-0.285, 0.72, z]}>
            <cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />
            <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0.285, 0.72, z]}>
            <cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />
            <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Vertical Slatted Front Bars */}
      {[-0.2, -0.1, 0, 0.1, 0.2].map((x) => (
        <mesh key={x} position={[x, 0.72, -0.435]}>
          <cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />
          <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
        </mesh>
      ))}

      {/* Subtle Semi-Transparent Mesh Side Panels for crisp depth */}
      <mesh position={[-0.285, 0.72, -0.02]}>
        <boxGeometry args={[0.006, 0.38, 0.82]} />
        <meshStandardMaterial color="#94a3b8" transparent opacity={0.18} roughness={0.4} />
      </mesh>
      <mesh position={[0.285, 0.72, -0.02]}>
        <boxGeometry args={[0.006, 0.38, 0.82]} />
        <meshStandardMaterial color="#94a3b8" transparent opacity={0.18} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.72, -0.435]}>
        <boxGeometry args={[0.56, 0.38, 0.006]} />
        <meshStandardMaterial color="#94a3b8" transparent opacity={0.18} roughness={0.4} />
      </mesh>

      {/* Solid Basket Bottom Tray */}
      <mesh position={[0, 0.52, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.032, 0.84]} />
        <meshStandardMaterial color={darkMetal} metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Inner Fold-out Child Seat / Small-Item Tray near Handle */}
      <mesh position={[0, 0.76, 0.27]} castShadow>
        <boxGeometry args={[0.54, 0.022, 0.22]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.84, 0.16]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.54, 0.15, 0.018]} />
        <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Emerald Front Bumper Guards */}
      <mesh position={[0, 0.52, -0.45]}>
        <boxGeometry args={[0.6, 0.05, 0.035]} />
        <meshStandardMaterial color={handleGrip} roughness={0.35} />
      </mesh>
      <mesh position={[-0.295, 0.92, -0.445]}>
        <boxGeometry args={[0.045, 0.045, 0.045]} />
        <meshStandardMaterial color={handleGrip} roughness={0.35} />
      </mesh>
      <mesh position={[0.295, 0.92, -0.445]}>
        <boxGeometry args={[0.045, 0.045, 0.045]} />
        <meshStandardMaterial color={handleGrip} roughness={0.35} />
      </mesh>

      {/* === LOWER CHASSIS & FRAME === */}
      <mesh position={[-0.25, 0.17, -0.02]} castShadow>
        <boxGeometry args={[0.032, 0.032, 0.78]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0.25, 0.17, -0.02]} castShadow>
        <boxGeometry args={[0.032, 0.032, 0.78]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.17, -0.39]}>
        <boxGeometry args={[0.53, 0.032, 0.032]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Lower Wire Shelf */}
      <mesh position={[0, 0.18, -0.02]} receiveShadow>
        <boxGeometry args={[0.46, 0.015, 0.68]} />
        <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.45} />
      </mesh>

      {/* Rear Angled Support Columns (connecting chassis -> basket -> handle) */}
      <mesh position={[-0.28, 0.58, 0.41]} rotation={[0.14, 0, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.02, 0.84, 10]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0.28, 0.58, 0.41]} rotation={[0.14, 0, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.02, 0.84, 10]} />
        <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.22} />
      </mesh>

      {/* === ERGONOMIC PUSH HANDLE BAR (Y = 0.98, Z = +0.46) === */}
      <mesh position={[0, 0.98, 0.46]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.62, 14]} />
        <meshStandardMaterial color={handleGrip} roughness={0.35} />
      </mesh>
      {/* Handle End Caps */}
      <mesh position={[-0.31, 0.98, 0.46]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshStandardMaterial color={accentDark} roughness={0.5} />
      </mesh>
      <mesh position={[0.31, 0.98, 0.46]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshStandardMaterial color={accentDark} roughness={0.5} />
      </mesh>
      {/* Center Handle Brand Cap */}
      <mesh position={[0, 0.985, 0.46]}>
        <boxGeometry args={[0.14, 0.042, 0.048]} />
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
          {/* Wheel Fork */}
          <mesh position={[0, 0.055, 0]}>
            <boxGeometry args={[0.05, 0.06, 0.035]} />
            <meshStandardMaterial color={chromeColor} metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Rubber Tire */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.072, 0.072, 0.038, 14]} />
            <meshStandardMaterial color={accentDark} roughness={0.8} />
          </mesh>
          {/* Hubcap */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.034, 0.034, 0.042, 10]} />
            <meshStandardMaterial color={handleGrip} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
