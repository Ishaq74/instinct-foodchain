import { describe, expect, it } from "vitest";
import { advanceMatchFrame } from "@/core/game/advance-match-frame";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";

const animal: AiControlledAnimal = {
  x: 0,
  y: 0,
  z: 0,
  angle: 0,
  speed: 0,
  stamina: 50,
  actionCooldownSeconds: 0,
  cryCooldownSeconds: 0,
  frozenRemainingSeconds: 0,
  dashRemainingSeconds: 0,
  velocityX: 0,
  velocityY: 0,
  velocityZ: 0,
  knownTarget: null,
};

const lioness = {
  id: "lioness",
  biome: "savanna",
  role: "predator",
  normalSpeed: 4,
  sprintSpeed: 17,
  staminaDrain: 22,
  visionRange: 45,
  canFly: false,
} as const;

const rabbit = {
  id: "rabbit",
  biome: "prairie",
  role: "prey",
  normalSpeed: 4,
  sprintSpeed: 13,
  staminaDrain: 14,
  visionRange: 0,
  canFly: false,
} as const;

const baseInput = {
  player: animal,
  ai: { ...animal, x: 8 },
  playerDefinition: rabbit,
  aiDefinition: lioness,
  playerMovement: { moveX: 0, moveZ: 0, runRequested: false },
  cryRequested: false,
  manualFlairRequested: false,
  refuge: { x: 80, z: 80 },
  windAngle: Math.PI,
  concealmentZones: [],
  remainingTime: 90,
  predatorHunger: 15,
  flairSeconds: 0,
  deltaSeconds: 0.05,
  random: () => 1,
};

describe("advanceMatchFrame", () => {
  it("advances the player before the AI observes its position", () => {
    const result = advanceMatchFrame({
      ...baseInput,
      playerMovement: {
        moveX: 1,
        moveZ: 0,
        runRequested: false,
      },
    });

    expect(result.player.x).toBeCloseTo(0.2);
    expect(result.ai.knownTarget).toEqual({
      x: result.player.x,
      z: result.player.z,
      age: 0.05,
    });
  });

  it("applies a player's cry before both animals advance", () => {
    const result = advanceMatchFrame({
      ...baseInput,
      playerDefinition: lioness,
      aiDefinition: rabbit,
      player: animal,
      ai: { ...animal, x: 8 },
      cryRequested: true,
    });

    expect(result.cryEmitted).toBe(true);
    expect(result.player.cryCooldownSeconds).toBeCloseTo(7.95);
    expect(result.ai.frozenRemainingSeconds).toBeCloseTo(0.75);
    expect(result.flairSeconds).toBeCloseTo(1.95);
  });

  it("lets the manual flair command override the cry signal in the same frame", () => {
    const result = advanceMatchFrame({
      ...baseInput,
      cryRequested: true,
      manualFlairRequested: true,
    });

    expect(result.cryEmitted).toBe(true);
    expect(result.manualFlairActivated).toBe(true);
    expect(result.flairSeconds).toBeCloseTo(2.95);
  });

  it("does not emit a cry while its cooldown is active", () => {
    const result = advanceMatchFrame({
      ...baseInput,
      player: { ...animal, cryCooldownSeconds: 2 },
      cryRequested: true,
    });

    expect(result.cryEmitted).toBe(false);
    expect(result.player.cryCooldownSeconds).toBeCloseTo(1.95);
  });

  it("advances match timers after both animal frames", () => {
    const result = advanceMatchFrame(baseInput);

    expect(result.remainingTime).toBeCloseTo(89.95);
    expect(result.predatorHunger).toBeCloseTo(15.025);
  });

  it("evaluates timeout after advancing the match timer", () => {
    const result = advanceMatchFrame({
      ...baseInput,
      remainingTime: 0.01,
    });

    expect(result.remainingTime).toBeCloseTo(-0.04);
    expect(result.victory).toEqual({
      winner: "prey",
      reason: "time-expired",
    });
  });

  it("keeps the player and AI roles independent of which side the player controls", () => {
    const result = advanceMatchFrame({
      ...baseInput,
      playerDefinition: lioness,
      aiDefinition: rabbit,
    });

    expect(result.victory).toBeNull();
    expect(result.player).toBeDefined();
    expect(result.ai).toBeDefined();
  });

  it("rejects a match whose animals have the same role", () => {
    expect(() =>
      advanceMatchFrame({
        ...baseInput,
        aiDefinition: rabbit,
      }),
    ).toThrow("A match requires one predator and one prey.");
  });

  it("rejects a zero or negative frame delta", () => {
    expect(() =>
      advanceMatchFrame({
        ...baseInput,
        deltaSeconds: 0,
      }),
    ).toThrow("A match frame requires a positive delta.");
  });

  it("preserves caller-owned properties on both animals", () => {
    const result = advanceMatchFrame({
      ...baseInput,
      player: { ...animal, cosmeticKey: "player-skin" },
      ai: { ...animal, x: 8, brainKey: "ai-brain" },
    });

    expect(result.player.cosmeticKey).toBe("player-skin");
    expect(result.ai.brainKey).toBe("ai-brain");
  });
});
