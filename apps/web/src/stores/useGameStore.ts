import { create } from 'zustand';
import type {
  CameraMode,
  CharacterGender,
  GraphicsQuality,
  SupermarketZoneMeta,
} from '@3dshop/shared';

export type CarryMode = 'none' | 'basket' | 'cart';

export interface InteractionPrompt {
  id: 'pick_cart' | 'pick_basket' | 'return_carrier' | 'checkout';
  label: string;
  keyHint: string;
  cartIndex?: number;
}

export interface GameState {
  hasStarted: boolean;
  selectedCharacter: CharacterGender;
  cameraMode: CameraMode;
  graphicsQuality: GraphicsQuality;
  isPointerLocked: boolean;
  isRunning: boolean;
  carryMode: CarryMode;
  takenCartIndex: number | null;
  activePrompt: InteractionPrompt | null;
  currentZone: SupermarketZoneMeta | null;
  thirdPersonDistance: number;
  startExperience: () => void;
  returnToMenu: () => void;
  setSelectedCharacter: (character: CharacterGender) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setPointerLocked: (locked: boolean) => void;
  setIsRunning: (running: boolean) => void;
  setCarryMode: (mode: CarryMode, cartIndex?: number) => void;
  setActivePrompt: (prompt: InteractionPrompt | null) => void;
  setCurrentZone: (zone: SupermarketZoneMeta | null) => void;
  adjustThirdPersonDistance: (delta: number) => void;
}

export const useGameStore = create<GameState>((set) => ({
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

  startExperience: () => set({ hasStarted: true }),
  returnToMenu: () => set({ hasStarted: false, isPointerLocked: false }),
  setSelectedCharacter: (selectedCharacter) => set({ selectedCharacter }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  toggleCameraMode: () =>
    set((state) => ({
      cameraMode: state.cameraMode === 'third_person' ? 'first_person' : 'third_person',
    })),
  setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),
  setPointerLocked: (isPointerLocked) => set({ isPointerLocked }),
  setIsRunning: (isRunning) => set({ isRunning }),
  setCarryMode: (carryMode, cartIndex) =>
    set({
      carryMode,
      takenCartIndex: carryMode === 'cart' ? (cartIndex ?? 0) : null,
    }),
  setActivePrompt: (activePrompt) =>
    set((state) => {
      if (
        state.activePrompt?.id === activePrompt?.id &&
        state.activePrompt?.label === activePrompt?.label &&
        state.activePrompt?.cartIndex === activePrompt?.cartIndex
      ) {
        return state;
      }
      return { activePrompt };
    }),
  setCurrentZone: (currentZone) =>
    set((state) => {
      if (state.currentZone?.id === currentZone?.id) {
        return state;
      }
      return { currentZone };
    }),
  adjustThirdPersonDistance: (delta) =>
    set((state) => ({
      thirdPersonDistance: Math.min(7.5, Math.max(1.5, state.thirdPersonDistance + delta)),
    })),
}));
