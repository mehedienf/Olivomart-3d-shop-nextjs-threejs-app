import { beforeEach, describe, expect, it } from 'vitest';
import { detectSupermarketZone } from '@3dshop/shared';
import { useGameStore } from './useGameStore';

describe('useGameStore & zone detection', () => {
  beforeEach(() => {
    useGameStore.setState({
      hasStarted: false,
      selectedCharacter: 'female',
      cameraMode: 'third_person',
      graphicsQuality: 'medium',
      isPointerLocked: false,
      isRunning: false,
      carryMode: 'none',
      takenCartIndex: null,
      activePrompt: null,
      currentZone: null,
      thirdPersonDistance: 3.8,
    });
  });

  it('toggles between third_person and first_person camera modes', () => {
    expect(useGameStore.getState().cameraMode).toBe('third_person');
    useGameStore.getState().toggleCameraMode();
    expect(useGameStore.getState().cameraMode).toBe('first_person');
    useGameStore.getState().toggleCameraMode();
    expect(useGameStore.getState().cameraMode).toBe('third_person');
  });

  it('clamps third-person camera zoom distance', () => {
    useGameStore.getState().adjustThirdPersonDistance(-10);
    expect(useGameStore.getState().thirdPersonDistance).toBe(1.5);
    useGameStore.getState().adjustThirdPersonDistance(20);
    expect(useGameStore.getState().thirdPersonDistance).toBe(7.5);
  });

  it('switches carryMode between none, cart, and basket and tracks takenCartIndex', () => {
    expect(useGameStore.getState().carryMode).toBe('none');
    expect(useGameStore.getState().takenCartIndex).toBeNull();
    useGameStore.getState().setCarryMode('cart', 1);
    expect(useGameStore.getState().carryMode).toBe('cart');
    expect(useGameStore.getState().takenCartIndex).toBe(1);
    useGameStore.getState().setCarryMode('basket');
    expect(useGameStore.getState().carryMode).toBe('basket');
    expect(useGameStore.getState().takenCartIndex).toBeNull();
    useGameStore.getState().setActivePrompt({
      id: 'return_carrier',
      label: 'Return Shopping Basket',
      keyHint: 'E',
    });
    expect(useGameStore.getState().activePrompt?.id).toBe('return_carrier');
    useGameStore.getState().setActivePrompt(null);
    expect(useGameStore.getState().activePrompt).toBeNull();
  });

  it('detects supermarket zones accurately from XZ coordinates', () => {
    expect(detectSupermarketZone(-15, 0)?.id).toBe('grocery');
    expect(detectSupermarketZone(5, 0)?.id).toBe('electronics');
    expect(detectSupermarketZone(15, 16)?.id).toBe('checkout');
    expect(detectSupermarketZone(0, 10)?.id).toBe('promotional');
    expect(detectSupermarketZone(0, 20)?.id).toBe('entrance');
  });
});
