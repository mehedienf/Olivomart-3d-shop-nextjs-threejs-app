'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Target hand pose. curl/thumb 0 = relaxed open, 1 = full grip. twist rotates the palm about the forearm. */
export interface HandPose {
  curl: number;
  thumb: number;
  twist: number;
}

export const HAND_POSES = {
  relaxed: { curl: 0.3, thumb: 0.15, twist: 0 },
  run: { curl: 0.6, thumb: 0.4, twist: 0 },
  grabProduct: { curl: 0.55, thumb: 0.5, twist: 0 },
  gripBar: { curl: 0.95, thumb: 0.75, twist: 1.4 },
  gripBasket: { curl: 0.9, thumb: 0.65, twist: 1.1 },
} satisfies Record<string, HandPose>;

/** Finger layout shared with tools/blender/build_characters.py (FINGER_SPEC / THUMB_SPEC). */
const FINGERS: { z: number; len: [number, number, number] }[] = [
  { z: -0.031, len: [0.038, 0.022, 0.018] },
  { z: -0.0105, len: [0.042, 0.025, 0.019] },
  { z: 0.0105, len: [0.039, 0.023, 0.018] },
  { z: 0.031, len: [0.031, 0.017, 0.015] },
];
const THUMB_LEN: [number, number] = [0.036, 0.03];
const CURL_MAX = [1.35, 1.55, 1.1];
const PALM_LEN = 0.092;

function Part({ root, name }: { root: THREE.Object3D; name: string }) {
  const obj = useMemo(() => {
    const src = root.getObjectByName(name);
    if (!src) return null;
    const c = src.clone(true);
    c.position.set(0, 0, 0);
    c.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return c;
  }, [root, name]);
  return obj ? <primitive object={obj} /> : null;
}

interface HandProps {
  /** Loaded character GLB scene that contains the palm / finger / thumb nodes. */
  root: THREE.Object3D;
  /** Mutable pose target; the hand eases toward it every frame. */
  pose: React.MutableRefObject<HandPose>;
  /** Mirror for the left hand (fingers then curl toward +X). */
  mirror?: boolean;
  scale?: number;
}

/**
 * Articulated hand: palm + 4 fingers x 3 joints + 3-joint thumb. Origin is the wrist, fingers
 * point down -Y, and the palm faces -X (right hand). Joints ease toward the target pose.
 */
export function Hand({ root, pose, mirror = false, scale = 1 }: HandProps) {
  const twistRef = useRef<THREE.Group>(null);
  const fingerRefs = useRef<(THREE.Group | null)[]>([]);
  const thumbRefs = useRef<(THREE.Group | null)[]>([]);
  const cur = useRef<HandPose>({ ...HAND_POSES.relaxed });

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 14);
    const target = pose.current;
    const c = cur.current;
    c.curl += (target.curl - c.curl) * k;
    c.thumb += (target.thumb - c.thumb) * k;
    c.twist += (target.twist - c.twist) * k;

    if (twistRef.current) twistRef.current.rotation.y = c.twist;
    for (let i = 0; i < 4; i++) {
      const spread = 1 + 0.06 * i;
      for (let j = 0; j < 3; j++) {
        const g = fingerRefs.current[i * 3 + j];
        if (g) g.rotation.z = -CURL_MAX[j]! * c.curl * spread;
      }
    }
    const [t0, t1, t2] = thumbRefs.current;
    if (t0) t0.rotation.set(0.35, 0, -c.thumb * 0.35);
    if (t1) t1.rotation.z = -c.thumb * 0.6;
    if (t2) t2.rotation.z = -c.thumb * 0.5;
  });

  return (
    <group scale={[mirror ? -scale : scale, scale, scale]}>
      <group ref={twistRef}>
        <Part root={root} name="palm" />
        {FINGERS.map((f, i) => (
          <group key={i} ref={(g) => {
              fingerRefs.current[i * 3] = g;
            }} position={[0, -PALM_LEN, f.z]}>
            <Part root={root} name={`f${i}a`} />
            <group ref={(g) => {
              fingerRefs.current[i * 3 + 1] = g;
            }} position={[0, -f.len[0], 0]}>
              <Part root={root} name={`f${i}b`} />
              <group ref={(g) => {
              fingerRefs.current[i * 3 + 2] = g;
            }} position={[0, -f.len[1], 0]}>
                <Part root={root} name={`f${i}c`} />
              </group>
            </group>
          </group>
        ))}
        <group ref={(g) => {
          thumbRefs.current[0] = g;
        }} position={[-0.012, -0.022, -0.03]}>
          <Part root={root} name="t0" />
          <group ref={(g) => {
          thumbRefs.current[1] = g;
        }} position={[0, -THUMB_LEN[0], 0]}>
            <Part root={root} name="t1" />
            <group ref={(g) => {
          thumbRefs.current[2] = g;
        }} position={[0, -THUMB_LEN[1], 0]}>
              <Part root={root} name="t2" />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
