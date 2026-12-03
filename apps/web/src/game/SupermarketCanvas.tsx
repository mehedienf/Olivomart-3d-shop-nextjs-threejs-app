'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { detectWebGLSupport, type WebGLSupportResult } from '@/lib/webgl';
import { useGameStore } from '@/stores/useGameStore';
import { GRAPHICS_PRESETS } from './config/graphicsPresets';
import { SupermarketScene } from './SupermarketScene';
import { WebGLFallback } from '@/components/WebGLFallback';

export function SupermarketCanvas() {
  const [webglSupport] = useState<WebGLSupportResult>(() => detectWebGLSupport());
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const preset = GRAPHICS_PRESETS[graphicsQuality];

  if (!webglSupport.supported) {
    return <WebGLFallback reason={webglSupport.reason} />;
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <Canvas
        shadows={preset.shadows}
        dpr={preset.dpr}
        camera={{ fov: 60, near: 0.1, far: 160, position: [0, 3.6, 40.5] }}
        gl={{
          antialias: preset.antialias,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <SupermarketScene />
      </Canvas>
    </div>
  );
}
