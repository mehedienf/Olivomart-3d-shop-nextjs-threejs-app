'use client';

import { useMemo } from 'react';
import { SUPERMARKET_ZONES } from '@3dshop/shared';
import { getFloorMedallionTexture } from '../materials/pbrTextures';

const DECAL_Y = 0.004;

/** Floor inlays: entrance medallion and soft zone-coloured tint under each department. */
export function FloorDecor() {
  const medallion = useMemo(() => getFloorMedallionTexture(), []);
  const zones = SUPERMARKET_ZONES.filter((z) => z.id !== 'entrance');

  return (
    <group>
      {zones.map((zone) => {
        const { minX, maxX, minZ, maxZ } = zone.bounds;
        return (
          <mesh
            key={zone.id}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[(minX + maxX) / 2, DECAL_Y, (minZ + maxZ) / 2]}
            renderOrder={1}
          >
            <planeGeometry args={[maxX - minX - 0.4, maxZ - minZ - 0.4]} />
            <meshStandardMaterial
              color={zone.accentColor}
              transparent
              opacity={0.1}
              roughness={0.4}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-2}
              polygonOffsetUnits={-2}
            />
          </mesh>
        );
      })}

      {medallion ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, DECAL_Y + 0.002, 16.5]} renderOrder={2}>
          <planeGeometry args={[4.8, 4.8]} />
          <meshStandardMaterial
            map={medallion}
            transparent
            roughness={0.3}
            metalness={0.1}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-4}
            polygonOffsetUnits={-4}
          />
        </mesh>
      ) : null}
    </group>
  );
}
