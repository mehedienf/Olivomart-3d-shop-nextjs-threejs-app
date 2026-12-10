'use client';

import { Suspense, useRef } from 'react';
import { Physics } from '@react-three/rapier';
import { Environment, Lightformer, Sky } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping, N8AO } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { SHELF_PLACEMENTS, STORE_DIMENSIONS } from './config/supermarketLayout';
import { StoreStructure } from './environment/StoreStructure';
import { StoreExterior } from './environment/StoreExterior';
import { ShelfUnit } from './environment/ShelfUnit';
import { PromoAndCheckout } from './environment/PromoAndCheckout';
import { StoreProps } from './environment/StoreProps';
import { FloorDecor } from './environment/FloorDecor';
import { PlayerController } from './player/PlayerController';
import { ProductRaycaster } from './interaction/ProductRaycaster';
import { useGameStore } from '@/stores/useGameStore';

/**
 * Top-level 3D Supermarket World composition inside R3F <Canvas>.
 * Includes atmospheric Sky, procedural PBR reflections, physics, and
 * adaptive post-processing (Bloom, Vignette, ACES Filmic ToneMapping).
 */
export function SupermarketScene() {
  const playerPositionRef = useRef(
    new THREE.Vector3(...STORE_DIMENSIONS.playerSpawn),
  );
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const enablePostProcessing = graphicsQuality !== 'low';

  return (
    <>
      <Sky
        distance={4500}
        sunPosition={[60, 52, 70]}
        inclination={0.58}
        azimuth={0.22}
        turbidity={1.2}
        rayleigh={0.55}
      />

      {/* Offline studio reflections for glossy porcelain tiles, glass doors, bottles & chrome */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.45}
          color="#ffffff"
          scale={[38, 42, 1]}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#e0f2fe"
          scale={[46, 14, 1]}
          position={[0, 6, 32]}
          rotation={[0, Math.PI, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#f8fafc"
          scale={[42, 10, 1]}
          position={[-26, 5, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#f8fafc"
          scale={[42, 10, 1]}
          position={[26, 5, 0]}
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
          <StoreProps />
          <FloorDecor />
          <PlayerController playerPositionRef={playerPositionRef} />
          <ProductRaycaster playerPositionRef={playerPositionRef} />
        </Physics>
      </Suspense>

      {enablePostProcessing ? (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          {/* Screen-space ambient occlusion: grounds shelves, products and cart in contact shadows */}
          <N8AO
            aoRadius={graphicsQuality === 'high' ? 1.6 : 1.2}
            distanceFalloff={1}
            intensity={graphicsQuality === 'high' ? 2.6 : 1.9}
            quality={graphicsQuality === 'high' ? 'high' : 'medium'}
            halfRes={graphicsQuality !== 'high'}
          />
          <Bloom
            mipmapBlur
            luminanceThreshold={1.65}
            luminanceSmoothing={0.2}
            intensity={0.16}
          />
          <Vignette eskil={false} offset={0.35} darkness={0.18} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : null}
    </>
  );
}
