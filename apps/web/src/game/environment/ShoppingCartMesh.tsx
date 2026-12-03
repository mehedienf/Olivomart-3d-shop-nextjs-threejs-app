'use client';

interface ShoppingCartMeshProps {
  scale?: number;
}

/**
 * Reusable lightweight stylized wheeled OlivoMart shopping cart.
 * Front of cart points along -Z, push handle is at +Z (y ≈ 0.96, z ≈ +0.46)
 * so the character stands behind +Z pushing forward along -Z.
 */
export function ShoppingCartMesh({ scale = 1 }: ShoppingCartMeshProps) {
  return (
    <group scale={[scale, scale, scale]}>
      {/* Main Wireframe Basket Cage */}
      <mesh position={[0, 0.7, -0.02]} castShadow>
        <boxGeometry args={[0.62, 0.44, 0.88]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} wireframe />
      </mesh>
      {/* Solid Bottom Tray */}
      <mesh position={[0, 0.47, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.045, 0.86]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Subtle OlivoMart Emerald Front Bumper */}
      <mesh position={[0, 0.47, -0.46]}>
        <boxGeometry args={[0.62, 0.06, 0.04]} />
        <meshStandardMaterial color="#10b981" roughness={0.4} />
      </mesh>

      {/* Lower Chassis Frame */}
      <mesh position={[0, 0.16, -0.02]}>
        <boxGeometry args={[0.54, 0.04, 0.8]} />
        <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Rear Vertical Support Posts (connecting chassis to handle) */}
      <mesh position={[-0.28, 0.56, 0.42]} rotation={[0.14, 0, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.82, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0.28, 0.56, 0.42]} rotation={[0.14, 0, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.82, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Push Handle Bar */}
      <mesh position={[0, 0.96, 0.47]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.028, 0.028, 0.64, 10]} />
        <meshStandardMaterial color="#ef4444" roughness={0.38} />
      </mesh>

      {/* 4 Caster Wheels */}
      {[
        [-0.24, 0.075, -0.36],
        [0.24, 0.075, -0.36],
        [-0.24, 0.075, 0.34],
        [0.24, 0.075, 0.34],
      ].map((pos, idx) => (
        <group key={idx} position={pos as [number, number, number]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.04, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.75} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.032, 0.032, 0.045, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
