import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { animalCatalog } from "@/core/data/animals";
import type { AnimalSpeciesId } from "@/core/types/animal";
import { createMatchState } from "@/core/game/create-match-state";
import type { MatchState } from "@/core/game/create-match-state";
import { savannaScenario } from "@/client/biomes/savanna/savanna-scenario";
import type { MatchScenario } from "@/client/biomes/match-scenario";

export type MatchDifficulty = "easy" | "normal" | "hard";

const DIFFICULTY_SPEED_MULTIPLIERS: Readonly<Record<MatchDifficulty, number>> = {
  easy: 0.85,
  normal: 1,
  hard: 1.12,
};

export interface MatchSetup {
  readonly playerSpeciesId?: AnimalSpeciesId;
  readonly aiSpeciesId?: AnimalSpeciesId;
  readonly difficulty?: MatchDifficulty;
}

const DEFAULT_SETUP: Required<MatchSetup> = {
  playerSpeciesId: "gazelle",
  aiSpeciesId: "lioness",
  difficulty: "normal",
};

/**
 * Builds the Core match from species choices and a gameplay scenario.
 * The Client chooses which scenario is currently playable; this function
 * validates opposing roles and biome consistency without depending on Three.js.
 */
export function createMatch(
  setup: MatchSetup = {},
  scenario: MatchScenario = savannaScenario,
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

  if (playerDefinition.role === aiDefinition.role) {
    throw new Error("The match match requires one predator and one prey.");
  }
  if (playerDefinition.biome !== scenario.biome || aiDefinition.biome !== scenario.biome) {
    throw new Error(`The selected species must belong to the "${scenario.biome}" match scenario.`);
  }

  const createAnimal = (
    spawn: MatchScenario["playerSpawn"],
    canFly: boolean,
  ): AiControlledAnimal => ({
    x: spawn.x,
    y: canFly ? 14 : 0,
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

  const playerSpawn = playerDefinition.role === "prey"
    ? scenario.playerSpawn
    : scenario.aiSpawn;
  const aiSpawn = aiDefinition.role === "predator"
    ? scenario.aiSpawn
    : scenario.playerSpawn;

  return createMatchState({
    player: createAnimal(playerSpawn, playerDefinition.canFly),
    ai: createAnimal(aiSpawn, aiDefinition.canFly),
    playerDefinition,
    aiDefinition,
    refuge: scenario.refuge,
    windAngle: scenario.windAngle,
    concealmentZones: scenario.concealmentZones,
  });
}
