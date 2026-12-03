import { describe, expect, it } from 'vitest';
import {
  PLAYER_CONSTANTS,
  clampPitch,
  computeMovementVelocity,
  computeThirdPersonCameraPosition,
  lerpAngle,
} from './movementMath';

describe('movementMath', () => {
  it('returns zero velocity when no directional keys are pressed', () => {
    const vel = computeMovementVelocity(
      { forward: false, backward: false, left: false, right: false, run: false },
      0,
    );
    expect(vel).toEqual({ vx: 0, vz: 0, speed: 0, isMoving: false });
  });

  it('moves along -Z when yaw is 0 and forward is pressed', () => {
    const vel = computeMovementVelocity(
      { forward: true, backward: false, left: false, right: false, run: false },
      0,
    );
    expect(vel.isMoving).toBe(true);
    expect(vel.vx).toBeCloseTo(0, 5);
    expect(vel.vz).toBeCloseTo(-PLAYER_CONSTANTS.walkSpeed, 5);
  });

  it('scales speed to runSpeed when Shift/run is held and normalizes diagonals', () => {
    const vel = computeMovementVelocity(
      { forward: true, backward: false, left: false, right: true, run: true },
      0,
    );
    expect(vel.isMoving).toBe(true);
    expect(Math.hypot(vel.vx, vel.vz)).toBeCloseTo(PLAYER_CONSTANTS.runSpeed, 5);
    expect(vel.vx).toBeGreaterThan(0);
    expect(vel.vz).toBeLessThan(0);
  });

  it('rotates movement direction consistently when yaw changes by 90 degrees', () => {
    const vel = computeMovementVelocity(
      { forward: true, backward: false, left: false, right: false, run: false },
      Math.PI / 2,
    );
    expect(vel.vx).toBeCloseTo(-PLAYER_CONSTANTS.walkSpeed, 5);
    expect(vel.vz).toBeCloseTo(0, 5);
  });

  it('clamps camera pitch within safe bounds', () => {
    expect(clampPitch(5)).toBe(PLAYER_CONSTANTS.maxPitch);
    expect(clampPitch(-5)).toBe(PLAYER_CONSTANTS.minPitch);
    expect(clampPitch(0.3)).toBe(0.3);
  });

  it('positions third-person camera behind target along +Z when yaw is 0', () => {
    const [x, y, z] = computeThirdPersonCameraPosition([0, 1.4, 10], 0, 0, 4);
    expect(x).toBeCloseTo(0, 5);
    expect(y).toBeGreaterThan(1.4);
    expect(z).toBeGreaterThan(10);
  });

  it('interpolates angles across the +/-PI wrap boundary cleanly', () => {
    const result = lerpAngle(Math.PI - 0.1, -Math.PI + 0.1, 0.5);
    expect(Math.abs(result)).toBeCloseTo(Math.PI, 4);
  });
});
