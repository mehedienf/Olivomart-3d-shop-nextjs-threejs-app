import type { GraphicsQuality } from '@3dshop/shared';

export interface GraphicsPresetConfig {
  label: string;
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  antialias: boolean;
  ceilingLightsCount: number;
}

export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPresetConfig> = {
  low: {
    label: 'Performance',
    dpr: [1, 1],
    shadows: false,
    shadowMapSize: 512,
    antialias: false,
    ceilingLightsCount: 9,
  },
  medium: {
    label: 'Balanced',
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 1024,
    antialias: true,
    ceilingLightsCount: 16,
  },
  high: {
    label: 'Ultra',
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 2048,
    antialias: true,
    ceilingLightsCount: 24,
  },
};
