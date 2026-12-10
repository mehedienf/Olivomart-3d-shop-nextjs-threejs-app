'use client';

import { RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier';
import { STORE_DIMENSIONS } from '../config/supermarketLayout';
import { AssetBoundary, MODEL_URLS, StaticGltf } from '../assets/kit';

const FRONT_WALL_INNER_Z = STORE_DIMENSIONS.halfDepth - 0.3;
const CHILLER_DEPTH = 0.9;
const CHILLER_WIDTH = 2.5;

/** Refrigerated dairy & drinks wall on the front-left, facing into the store. */
const CHILLER_X = [-19.5, -17, -14.5, -12] as const;

const PLANT_POSITIONS: ReadonlyArray<[number, number, number]> = [
  [-3.9, 0, 22.7],
  [3.9, 0, 22.7],
  [-20.6, 0, 22.5],
  [20.4, 0, 22.5],
];

/** Blender-modelled set dressing: chiller wall and potted plants. */
export function StoreProps() {
  return (
    <group>
      {CHILLER_X.map((x) => (
        <group
          key={`chiller-${x}`}
          position={[x, 0, FRONT_WALL_INNER_Z - CHILLER_DEPTH / 2]}
          rotation={[0, Math.PI, 0]}
        >
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[CHILLER_WIDTH / 2, 1, CHILLER_DEPTH / 2]} position={[0, 1, 0]} />
          </RigidBody>
          <AssetBoundary fallback={null}>
            <StaticGltf url={MODEL_URLS.chiller} />
          </AssetBoundary>
        </group>
      ))}

      {PLANT_POSITIONS.map((pos, i) => (
        <group key={`plant-${i}`} position={pos} rotation={[0, i * 1.3, 0]}>
          <RigidBody type="fixed" colliders={false}>
            <CylinderCollider args={[0.7, 0.3]} position={[0, 0.7, 0]} />
          </RigidBody>
          <AssetBoundary fallback={null}>
            <StaticGltf url={MODEL_URLS.plant} />
          </AssetBoundary>
        </group>
      ))}
    </group>
  );
}
