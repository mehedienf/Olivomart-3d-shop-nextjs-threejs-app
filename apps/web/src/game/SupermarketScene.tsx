'use client';

import { Suspense, useRef } from 'react';
import { Physics } from '@react-three/rapier';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { SHELF_PLACEMENTS, STORE_DIMENSIONS } from './config/supermarketLayout';
import { StoreStructure } from './environment/StoreStructure';
import { StoreExterior } from './environment/StoreExterior';
import { ShelfUnit } from './environment/ShelfUnit';
import { PromoAndCheckout } from './environment/PromoAndCheckout';
import { PlayerController } from './player/PlayerController';
import { ProductRaycaster } from './interaction/ProductRaycaster';

/**
 * Top-level 3D Supermarket World composition inside R3F <Canvas>.
 */
export function SupermarketScene() {
  const playerPositionRef = useRef(
    new THREE.Vector3(...STORE_DIMENSIONS.playerSpawn),
  );

  return (
    <>
      <color attach="background" args={['#dbeafe']} />
      <fog attach="fog" args={['#dbeafe', 48, 110]} />

      {/* Lightweight offline procedural reflections for polished floor, chrome carts & glass */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#fffbeb"
          scale={[36, 40, 1]}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#e0f2fe"
          scale={[40, 10, 1]}
          position={[0, 4, 28]}
          rotation={[0, Math.PI, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.5}
          color="#f8fafc"
          scale={[40, 8, 1]}
          position={[-26, 4, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.5}
          color="#f8fafc"
          scale={[40, 8, 1]}
          position={[26, 4, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      <Suspense fallback={null}>
        <Physics gravity={[0, -20, 0]} timeStep={1 / 60}>
          <StoreStructure playerPositionRef={playerPositionRef} />
          <StoreExterior />

          {SHELF_PLACEMENTS.map((shelf) => (
            <ShelfUnit key={shelf.id} shelf={shelf} />
          ))}

          <PromoAndCheckout playerPositionRef={playerPositionRef} />
          <PlayerController playerPositionRef={playerPositionRef} />
          <ProductRaycaster playerPositionRef={playerPositionRef} />
        </Physics>
      </Suspense>
    </>
  );
}
