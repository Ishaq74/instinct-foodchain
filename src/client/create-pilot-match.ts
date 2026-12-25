import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { animalCatalog } from "@/core/data/animals";
import type { AnimalSpeciesId } from "@/core/types/animal";
import { createMatchState } from "@/core/game/create-match-state";
import type { MatchState } from "@/core/game/create-match-state";
import {
  savannaPilotScenario,
  type PilotScenario,
} from "@/client/scenarios/savanna-pilot";

export type PilotDifficulty = "easy" | "normal" | "hard";

const DIFFICULTY_SPEED_MULTIPLIERS: Readonly<Record<PilotDifficulty, number>> = {
  easy: 0.85,
  normal: 1,
  hard: 1.12,
};

export interface PilotMatchSetup {
  readonly playerSpeciesId?: AnimalSpeciesId;
  readonly aiSpeciesId?: AnimalSpeciesId;
  readonly difficulty?: PilotDifficulty;
}

const DEFAULT_SETUP: Required<PilotMatchSetup> = {
  playerSpeciesId: "gazelle",
  aiSpeciesId: "lioness",
  difficulty: "normal",
};

/**
 * Builds the Core match from species choices and a gameplay scenario.
 * The current renderer supports savanna only; scenario data stays independent
 * from both Core state construction and Three.js presentation.
 */
export function createPilotMatch(
  setup: PilotMatchSetup = {},
  scenario: PilotScenario = savannaPilotScenario,
): MatchState<AiControlledAnimal, AiControlledAnimal> {
  const playerDefinition = animalCatalog[setup.playerSpeciesId ?? DEFAULT_SETUP.playerSpeciesId];
  const baseAiDefinition = animalCatalog[setup.aiSpeciesId ?? DEFAULT_SETUP.aiSpeciesId];
  const difficulty = setup.difficulty ?? "normal";
  const speedMultiplier = DIFFICULTY_SPEED_MULTIPLIERS[difficulty];
  const aiDefinition = {
    ...baseAiDefinition,
    normalSpeed: baseAiDefinition.normalSpeed * speedMultiplier,
    sprintSpeed: baseAiDefinition.sprintSpeed * speedMultiplier,
  };

  if (playerDefinition.role !== "prey") {
    throw new Error("The pilot player must select a prey species.");
  }
  if (aiDefinition.role !== "predator") {
    throw new Error("The pilot AI must select a predator species.");
  }
  if (scenario.biome !== "savanna") {
    throw new Error("The browser pilot scene currently supports savanna scenarios only.");
  }
  if (playerDefinition.biome !== scenario.biome || aiDefinition.biome !== scenario.biome) {
    throw new Error(`The selected species must belong to the "${scenario.biome}" pilot scenario.`);
  }

  const createAnimal = (
    spawn: PilotScenario["playerSpawn"],
  ): AiControlledAnimal => ({
    x: spawn.x,
    y: 0,
    z: spawn.z,
    angle: spawn.angle,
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
    player: createAnimal(scenario.playerSpawn),
    ai: createAnimal(scenario.aiSpawn),
    playerDefinition,
    aiDefinition,
    refuge: scenario.refuge,
    windAngle: scenario.windAngle,
    concealmentZones: scenario.concealmentZones,
  });
}
