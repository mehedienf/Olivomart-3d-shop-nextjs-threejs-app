export interface MovementInput {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  run: boolean;
}

export interface HorizontalVelocity {
  vx: number;
  vz: number;
  speed: number;
  isMoving: boolean;
}

export const PLAYER_CONSTANTS = {
  walkSpeed: 4.8,
  runSpeed: 8.2,
  jumpVelocity: 6.8,
  accelerationLerp: 14,
  rotationLerp: 12,
  eyeHeight: 1.54,
  thirdPersonTargetHeight: 1.38,
  thirdPersonPitchOffset: 0.16,
  minPitch: -1.15,
  maxPitch: 1.15,
  mouseSensitivity: 0.0024,
  capsuleHalfHeight: 0.5,
  capsuleRadius: 0.35,
} as const;

export function clampPitch(pitch: number): number {
  return Math.max(PLAYER_CONSTANTS.minPitch, Math.min(PLAYER_CONSTANTS.maxPitch, pitch));
}

/**
 * Computes desired horizontal velocity (XZ plane) from keyboard inputs and camera yaw.
 * Preserves direction seamlessly across First Person and Third Person camera modes.
 */
export function computeMovementVelocity(
  input: MovementInput,
  yaw: number,
  walkSpeed = PLAYER_CONSTANTS.walkSpeed,
  runSpeed = PLAYER_CONSTANTS.runSpeed,
): HorizontalVelocity {
  const forwardAxis = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
  const strafeAxis = (input.right ? 1 : 0) - (input.left ? 1 : 0);

  if (forwardAxis === 0 && strafeAxis === 0) {
    return { vx: 0, vz: 0, speed: 0, isMoving: false };
  }

  // Forward unit vector for Three.js camera facing -Z at yaw = 0
  const forwardX = -Math.sin(yaw);
  const forwardZ = -Math.cos(yaw);

  // Right unit vector perpendicular to forward on XZ plane
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  let dirX = forwardX * forwardAxis + rightX * strafeAxis;
  let dirZ = forwardZ * forwardAxis + rightZ * strafeAxis;

  const length = Math.hypot(dirX, dirZ);
  if (length > 0) {
    dirX /= length;
    dirZ /= length;
  }

  const targetSpeed = input.run ? runSpeed : walkSpeed;
  return {
    vx: dirX * targetSpeed,
    vz: dirZ * targetSpeed,
    speed: targetSpeed,
    isMoving: true,
  };
}

/**
 * Computes ideal third-person camera coordinates orbiting behind the character target.
 */
export function computeThirdPersonCameraPosition(
  target: [number, number, number],
  yaw: number,
  pitch: number,
  distance: number,
): [number, number, number] {
  const effectivePitch = Math.max(-0.55, Math.min(0.95, pitch + PLAYER_CONSTANTS.thirdPersonPitchOffset));
  const horizontalDist = distance * Math.cos(effectivePitch);
  const verticalOffset = distance * Math.sin(effectivePitch);

  const camX = target[0] + Math.sin(yaw) * horizontalDist;
  const camY = Math.max(0.45, target[1] + verticalOffset);
  const camZ = target[2] + Math.cos(yaw) * horizontalDist;

  return [camX, camY, camZ];
}

/**
 * Shortest-angle interpolation helper for smooth character yaw rotation.
 */
export function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff < -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  return current + diff * Math.min(1, Math.max(0, alpha));
}
