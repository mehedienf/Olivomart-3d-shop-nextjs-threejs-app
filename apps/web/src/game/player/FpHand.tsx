'use client';

import { useRef, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import type { CharacterGender } from '@3dshop/shared';
import { AssetBoundary } from '../assets/kit';
import { Hand, type HandPose } from './Hand';
import { CHARACTER_URLS } from './RealisticCharacter';

interface FpHandProps {
  gender: CharacterGender;
  side: 'left' | 'right';
  pose: HandPose;
  /** Wrist position and pitch (radians about X) in the parent group. */
  position: [number, number, number];
  pitch: number;
  fallback: ReactNode;
}

function FpHandInner({ gender, side, pose, position, pitch }: Omit<FpHandProps, 'fallback'>) {
  const { scene } = useGLTF(CHARACTER_URLS[gender]);
  const poseRef = useRef<HandPose>(pose); // poses are constants per call site
  return (
    <group position={position} rotation={[pitch, 0, 0]}>
      <Hand root={scene} pose={poseRef} mirror={side === 'left'} scale={gender === 'female' ? 0.94 : 1} />
    </group>
  );
}

/** First-person articulated hand; shows the legacy box hand while loading or if the model fails. */
export function FpHand({ fallback, ...rest }: FpHandProps) {
  return (
    <AssetBoundary fallback={fallback}>
      <FpHandInner {...rest} />
    </AssetBoundary>
  );
}
