import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { animalCatalog } from "@/core/data/animals";
import { createMatchState } from "@/core/game/create-match-state";
import type { MatchState } from "@/core/game/create-match-state";

export const PILOT_REFUGE = { x: 0, z: 75 } as const;

export const PILOT_CONCEALMENT_ZONES = [
  { x: -18, z: 8, radius: 8 },
  { x: 17, z: 24, radius: 9 },
  { x: -12, z: 43, radius: 10 },
  { x: 20, z: 56, radius: 8 },
] as const;

/**
 * Small, deterministic starting scenario for the isolated browser pilot.
 * It exercises the real prey/predator Core rules without importing the
 * historical prototype's world generator or presentation code.
 */
export function createPilotMatch(): MatchState<AiControlledAnimal, AiControlledAnimal> {
  const createAnimal = (
    x: number,
    z: number,
    angle: number,
  ): AiControlledAnimal => ({
    x,
    y: 0,
    z,
    angle,
    speed: 0,
    stamina: 100,
    actionCooldownSeconds: 0,
    cryCooldownSeconds: 0,
    frozenRemainingSeconds: 0,
    dashRemainingSeconds: 0,
    velocityX: 0,
    velocityY: 0,
    velocityZ: 0,
    knownTarget: null,
  });

  return createMatchState({
    player: createAnimal(0, 0, 0),
    ai: createAnimal(0, -25, Math.PI),
    playerDefinition: animalCatalog.gazelle,
    aiDefinition: animalCatalog.lioness,
    refuge: PILOT_REFUGE,
    windAngle: Math.PI / 2,
    concealmentZones: PILOT_CONCEALMENT_ZONES,
  });
}
