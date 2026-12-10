'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { detectSupermarketZone } from '@3dshop/shared';
import { STORE_DIMENSIONS } from '../config/supermarketLayout';
import { useGameStore } from '@/stores/useGameStore';
import { isShopOverlayOpen, useShopStore } from '@/stores/useShopStore';
import { CharacterAvatar } from './CharacterAvatar';
import {
  PLAYER_CONSTANTS,
  clampPitch,
  computeMovementVelocity,
  computeThirdPersonCameraPosition,
  lerpAngle,
} from './movementMath';

interface PlayerControllerProps {
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
}

export function PlayerController({ playerPositionRef }: PlayerControllerProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const avatarGroupRef = useRef<THREE.Group>(null);
  const speedRef = useRef(0);

  const yawRef = useRef(0); // 0 faces -Z (into the supermarket from entrance)
  const pitchRef = useRef(0.12);
  const avatarYawRef = useRef(0);
  const isDraggingLookRef = useRef(false);

  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    run: false,
    jumpQueued: false,
  });

  const { camera, gl } = useThree();
  const { rapier, world } = useRapier();

  const cameraMode = useGameStore((s) => s.cameraMode);
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const hasStarted = useGameStore((s) => s.hasStarted);
  const carryMode = useGameStore((s) => s.carryMode);

  // Reusable math objects to avoid per-frame GC allocations
  const rayOriginVec = useRef(new THREE.Vector3());
  const rayDirVec = useRef(new THREE.Vector3());
  const desiredCamPos = useRef(new THREE.Vector3());
  const lookTargetVec = useRef(new THREE.Vector3());

  useEffect(() => {
    const domElement = gl.domElement;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.run = true;
          break;
        case 'Space':
          if (!event.repeat) {
            keysRef.current.jumpQueued = true;
          }
          break;
        case 'KeyC':
          if (!event.repeat) {
            useGameStore.getState().toggleCameraMode();
          }
          break;
        case 'KeyE':
          if (!event.repeat) {
            const store = useGameStore.getState();
            const shop = useShopStore.getState();
            if (!store.hasStarted || isShopOverlayOpen(shop)) break;

            if (store.activePrompt?.id === 'pick_cart') {
              store.setCarryMode('cart', store.activePrompt.cartIndex);
            } else if (store.activePrompt?.id === 'pick_basket') {
              store.setCarryMode('basket');
            } else if (store.activePrompt?.id === 'return_carrier') {
              store.setCarryMode('none');
            } else if (store.activePrompt?.id === 'checkout') {
              shop.openCheckout();
            } else if (shop.hoveredProduct) {
              shop.openProductModal(
                shop.hoveredProduct.product,
                shop.hoveredProduct.slotKey,
              );
            }
          }
          break;
        case 'KeyF':
          if (!event.repeat) {
            const store = useGameStore.getState();
            const shop = useShopStore.getState();
            if (!store.hasStarted || isShopOverlayOpen(shop)) break;

            if (shop.heldProduct) {
              // Step 2: Put held product from hand into Cart / Basket
              void shop.putHeldProductInCart();
            } else if (shop.hoveredProduct) {
              // Step 1: Pick product off the shelf into hand
              shop.pickProductToHand(
                shop.hoveredProduct.product,
                shop.hoveredProduct.slotKey,
              );
            }
          }
          break;
        case 'KeyQ':
          if (!event.repeat) {
            const shop = useShopStore.getState();
            if (shop.heldProduct) {
              shop.putBackHeldProduct();
            }
          }
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.run = false;
          break;
        default:
          break;
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      const store = useGameStore.getState();
      if (!store.hasStarted) return;

      const isLocked = document.pointerLockElement === domElement;
      if (!isLocked && !isDraggingLookRef.current) return;

      yawRef.current -= event.movementX * PLAYER_CONSTANTS.mouseSensitivity;
      pitchRef.current = clampPitch(
        pitchRef.current + event.movementY * PLAYER_CONSTANTS.mouseSensitivity * (store.cameraMode === 'first_person' ? -1 : 1),
      );
    };

    const handleMouseDown = (event: MouseEvent) => {
      const game = useGameStore.getState();
      const shop = useShopStore.getState();
      if (!game.hasStarted || isShopOverlayOpen(shop)) return;
      if (event.button === 0) {
        isDraggingLookRef.current = true;
        if (document.pointerLockElement !== domElement && typeof domElement.requestPointerLock === 'function') {
          try {
            const maybePromise = domElement.requestPointerLock() as unknown as Promise<void> | undefined;
            if (maybePromise && typeof maybePromise.catch === 'function') {
              maybePromise.catch(() => {
                // Pointer lock can be rejected in some embedded/automated browsers; drag fallback stays active.
              });
            }
          } catch {
            // Drag fallback remains active
          }
        }
      }
    };

    const handleMouseUp = () => {
      isDraggingLookRef.current = false;
    };

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === domElement;
      useGameStore.getState().setPointerLocked(locked);
    };

    const handleWheel = (event: WheelEvent) => {
      const store = useGameStore.getState();
      if (!store.hasStarted || store.cameraMode !== 'third_person') return;
      event.preventDefault();
      // Normalize mouse wheel (line mode) and trackpad (pixel mode) deltas
      const rawDelta = event.deltaMode === 1 ? event.deltaY * 28 : event.deltaY;
      const clampedStep = Math.max(-1.2, Math.min(1.2, rawDelta * 0.0065));
      store.adjustThirdPersonDistance(clampedStep);
    };

    const handleBlur = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.run = false;
      isDraggingLookRef.current = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    domElement.addEventListener('mousedown', handleMouseDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('wheel', handleWheel);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      domElement.removeEventListener('mousedown', handleMouseDown);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const body = rigidBodyRef.current;
    if (!body) return;

    const currentPos = body.translation();
    playerPositionRef.current.set(currentPos.x, currentPos.y, currentPos.z);

    const store = useGameStore.getState();

    // Update current zone indicator (only fires Zustand update when zone changes)
    const detectedZone = detectSupermarketZone(currentPos.x, currentPos.z);
    store.setCurrentZone(detectedZone);

    const currentVel = body.linvel();
    const canMove = hasStarted;

    const desired = canMove
      ? computeMovementVelocity(keysRef.current, yawRef.current)
      : { vx: 0, vz: 0, speed: 0, isMoving: false };

    const alpha = Math.min(1, delta * PLAYER_CONSTANTS.accelerationLerp);
    const nextVx = THREE.MathUtils.lerp(currentVel.x, desired.vx, alpha);
    const nextVz = THREE.MathUtils.lerp(currentVel.z, desired.vz, alpha);
    let nextVy = currentVel.y;

    // Ground detection via downward Rapier raycast from capsule center
    const ray = new rapier.Ray(
      { x: currentPos.x, y: currentPos.y + 0.5, z: currentPos.z },
      { x: 0, y: -1, z: 0 },
    );
    const groundHit = world.castRay(ray, 0.62, true, undefined, undefined, undefined, body);
    const isGrounded = groundHit !== null && Math.abs(currentVel.y) < 0.8;

    if (canMove && keysRef.current.jumpQueued) {
      keysRef.current.jumpQueued = false;
      if (isGrounded) {
        nextVy = PLAYER_CONSTANTS.jumpVelocity;
      }
    }

    body.setLinvel({ x: nextVx, y: nextVy, z: nextVz }, true);

    const horizontalSpeed = Math.hypot(nextVx, nextVz);
    speedRef.current = horizontalSpeed;

    const runningNow = desired.isMoving && keysRef.current.run && canMove;
    if (store.isRunning !== runningNow) {
      store.setIsRunning(runningNow);
    }

    // Character (and pushed cart) always rotates to follow mouse look direction (yaw)
    if (avatarGroupRef.current) {
      if (store.cameraMode === 'first_person') {
        avatarYawRef.current = yawRef.current;
      } else {
        avatarYawRef.current = lerpAngle(
          avatarYawRef.current,
          yawRef.current,
          delta * 16,
        );
      }
      avatarGroupRef.current.rotation.y = avatarYawRef.current;
    }

    // Camera Positioning & Collision Prevention
    if (store.cameraMode === 'first_person') {
      camera.position.set(
        currentPos.x,
        currentPos.y + PLAYER_CONSTANTS.eyeHeight,
        currentPos.z,
      );
      const euler = new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);
    } else {
      // Straight-behind centered 3P camera with look target slightly above head
      // so the character stays centered and the focus reticle sits cleanly above/in front of the head.
      const targetTuple: [number, number, number] = [
        currentPos.x,
        currentPos.y + 1.78,
        currentPos.z,
      ];
      const idealCam = computeThirdPersonCameraPosition(
        targetTuple,
        yawRef.current,
        pitchRef.current,
        store.thirdPersonDistance,
      );

      rayOriginVec.current.set(currentPos.x, currentPos.y + 1.65, currentPos.z);
      desiredCamPos.current.set(idealCam[0], idealCam[1], idealCam[2]);
      rayDirVec.current.subVectors(desiredCamPos.current, rayOriginVec.current);
      const boomDistance = rayDirVec.current.length();

      if (boomDistance > 0.01) {
        rayDirVec.current.normalize();
        const camRay = new rapier.Ray(
          {
            x: rayOriginVec.current.x,
            y: rayOriginVec.current.y,
            z: rayOriginVec.current.z,
          },
          {
            x: rayDirVec.current.x,
            y: rayDirVec.current.y,
            z: rayDirVec.current.z,
          },
        );
        const wallHit = world.castRay(camRay, boomDistance, true, undefined, undefined, undefined, body);
        if (wallHit !== null && wallHit.timeOfImpact < boomDistance) {
          const safeDist = Math.max(0.6, wallHit.timeOfImpact - 0.28);
          desiredCamPos.current.copy(rayOriginVec.current).addScaledVector(rayDirVec.current, safeDist);
        }
      }

      camera.position.lerp(desiredCamPos.current, Math.min(1, delta * 18));
      const forwardAim = 4.0;
      lookTargetVec.current.set(
        targetTuple[0] - Math.sin(yawRef.current) * forwardAim,
        targetTuple[1] - Math.sin(pitchRef.current) * forwardAim,
        targetTuple[2] - Math.cos(yawRef.current) * forwardAim,
      );
      camera.lookAt(lookTargetVec.current);
    }
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      type="dynamic"
      colliders={false}
      position={STORE_DIMENSIONS.playerSpawn}
      enabledRotations={[false, false, false]}
      linearDamping={0.4}
      mass={1}
    >
      <CapsuleCollider
        args={[PLAYER_CONSTANTS.capsuleHalfHeight, PLAYER_CONSTANTS.capsuleRadius]}
        position={[0, PLAYER_CONSTANTS.capsuleHalfHeight + PLAYER_CONSTANTS.capsuleRadius, 0]}
      />
      <group ref={avatarGroupRef} name="player-avatar-root">
        <CharacterAvatar
          gender={selectedCharacter}
          visible={cameraMode === 'third_person'}
          carryMode={carryMode}
          speedRef={speedRef}
        />
      </group>
    </RigidBody>
  );
}
