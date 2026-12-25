import { describe, expect, it } from "vitest";
import {
  createMatchState,
  INITIAL_MATCH_TIME_SECONDS,
  INITIAL_PREDATOR_HUNGER,
} from "@/core/game/create-match-state";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";

const animal: AiControlledAnimal = {
  x: 0,
  y: 0,
  z: 0,
  angle: 0,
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
};

const predator = {
  id: "lioness",
  biome: "savanna",
  role: "predator",
  normalSpeed: 4,
  sprintSpeed: 17,
  staminaDrain: 22,
  visionRange: 45,
  canFly: false,
} as const;

const prey = {
  id: "gazelle",
  biome: "savanna",
  role: "prey",
  normalSpeed: 5,
  sprintSpeed: 15,
  staminaDrain: 8,
  visionRange: 40,
  canFly: false,
} as const;

const baseInput = {
  player: animal,
  ai: { ...animal, x: 8 },
  playerDefinition: prey,
  aiDefinition: predator,
  refuge: { x: 12, z: 75 },
  windAngle: Math.PI / 2,
  concealmentZones: [{ x: 4, z: 6, radius: 8 }],
};

describe("createMatchState", () => {
  it("uses the historical initial match timers", () => {
    const state = createMatchState(baseInput);

    expect(state.remainingTime).toBe(INITIAL_MATCH_TIME_SECONDS);
    expect(state.predatorHunger).toBe(INITIAL_PREDATOR_HUNGER);
    expect(state.flairSeconds).toBe(0);
    expect(state.victory).toBeNull();
  });

  it("starts with the supplied player, AI and environment", () => {
    const state = createMatchState(baseInput);

    expect(state.player).toBe(baseInput.player);
    expect(state.ai).toBe(baseInput.ai);
    expect(state.playerDefinition).toBe(prey);
    expect(state.aiDefinition).toBe(predator);
    expect(state.refuge).toBe(baseInput.refuge);
    expect(state.windAngle).toBe(baseInput.windAngle);
    expect(state.concealmentZones).toBe(baseInput.concealmentZones);
  });

  it("supports the player controlling the predator", () => {
    const state = createMatchState({
      ...baseInput,
      playerDefinition: predator,
      aiDefinition: prey,
    });

    expect(state.playerDefinition.role).toBe("predator");
    expect(state.aiDefinition.role).toBe("prey");
  });

  it("rejects two predators or two prey", () => {
    expect(() =>
      createMatchState({
        ...baseInput,
        aiDefinition: prey,
      }),
    ).toThrow("A match requires one predator and one prey.");

    expect(() =>
      createMatchState({
        ...baseInput,
        playerDefinition: predator,
        aiDefinition: predator,
      }),
    ).toThrow("A match requires one predator and one prey.");
  });

  it("preserves caller-owned animal properties", () => {
    const state = createMatchState({
      ...baseInput,
      player: { ...animal, cosmeticKey: "player-skin" },
      ai: { ...animal, brainKey: "ai-brain" },
    });

    expect(state.player.cosmeticKey).toBe("player-skin");
    expect(state.ai.brainKey).toBe("ai-brain");
  });

  it("does not mutate the supplied input", () => {
    const input = { ...baseInput };

    createMatchState(input);

    expect(input).toEqual(baseInput);
  });
});
