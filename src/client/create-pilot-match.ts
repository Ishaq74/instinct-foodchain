import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { animalCatalog } from "@/core/data/animals";
import type { AnimalSpeciesId } from "@/core/types/animal";
import { createMatchState } from "@/core/game/create-match-state";
import type { MatchState } from "@/core/game/create-match-state";

export const PILOT_REFUGE = { x: 0, z: 75 } as const;

export const PILOT_CONCEALMENT_ZONES = [
  { x: -18, z: 8, radius: 8 },
  { x: 17, z: 24, radius: 9 },
  { x: -12, z: 43, radius: 10 },
  { x: 20, z: 56, radius: 8 },
] as const;

export interface PilotMatchSetup {
  readonly playerSpeciesId?: AnimalSpeciesId;
  readonly aiSpeciesId?: AnimalSpeciesId;
}

const DEFAULT_SETUP: Required<PilotMatchSetup> = {
  playerSpeciesId: "gazelle",
  aiSpeciesId: "lioness",
};

/**
 * Creates the deterministic savanna pilot scenario for the selected species.
 * The player remains the prey and the AI remains the predator until the
 * Client's HUD, controls and victory presentation support role reversal.
 */
export function createPilotMatch(
  setup: PilotMatchSetup = {},
): MatchState<AiControlledAnimal, AiControlledAnimal> {
  const playerDefinition = animalCatalog[setup.playerSpeciesId ?? DEFAULT_SETUP.playerSpeciesId];
  const aiDefinition = animalCatalog[setup.aiSpeciesId ?? DEFAULT_SETUP.aiSpeciesId];

  if (playerDefinition.role !== "prey") {
    throw new Error("The pilot player must select a prey species.");
  }
  if (aiDefinition.role !== "predator") {
    throw new Error("The pilot AI must select a predator species.");
  }
  if (playerDefinition.biome !== "savanna" || aiDefinition.biome !== "savanna") {
    throw new Error("The browser pilot currently supports savanna species only.");
  }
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
    playerDefinition,
    aiDefinition,
    refuge: PILOT_REFUGE,
    windAngle: Math.PI / 2,
    concealmentZones: PILOT_CONCEALMENT_ZONES,
  });
}
