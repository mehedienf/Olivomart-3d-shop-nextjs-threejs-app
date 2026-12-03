'use client';

import type { CharacterGender } from '@3dshop/shared';
import type { CarryMode } from '@/stores/useGameStore';
import { StylizedMaleCharacter } from './StylizedMaleCharacter';
import { PlaceholderCharacter } from './PlaceholderCharacter';

interface CharacterAvatarProps {
  gender: CharacterGender;
  visible: boolean;
  carryMode: CarryMode;
  speedRef: React.MutableRefObject<number>;
}

/**
 * Modular character visual switcher.
 * Uses the lightweight articulated StylizedMaleCharacter for Male
 * and PlaceholderCharacter for Female.
 */
export function CharacterAvatar({
  gender,
  visible,
  carryMode,
  speedRef,
}: CharacterAvatarProps) {
  if (gender === 'male') {
    return (
      <StylizedMaleCharacter
        visible={visible}
        carryMode={carryMode}
        speedRef={speedRef}
      />
    );
  }

  return (
    <PlaceholderCharacter
      gender={gender}
      visible={visible}
      carryMode={carryMode}
      speedRef={speedRef}
    />
  );
}
