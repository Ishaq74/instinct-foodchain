import { describe, expect, it, vi } from "vitest";
import { advanceMatchFixedSteps } from "@/application/advance-match-fixed-steps";
import type { MatchInputSnapshot } from "@/application/match-input";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { createMatchState } from "@/core/game/create-match-state";

const predator = {
  id: "lioness", biome: "savanna", role: "predator",
  normalSpeed: 4, sprintSpeed: 17, staminaDrain: 22,
  visionRange: 45, canFly: false,
} as const;
const prey = {
  id: "gazelle", biome: "savanna", role: "prey",
  normalSpeed: 5, sprintSpeed: 15, staminaDrain: 8,
  visionRange: 40, canFly: false,
} as const;
const animal: AiControlledAnimal = {
  x: 0, y: 0, z: 0, angle: 0, speed: 0, stamina: 100,
  actionCooldownSeconds: 0, cryCooldownSeconds: 0,
  frozenRemainingSeconds: 0, dashRemainingSeconds: 0,
  velocityX: 0, velocityY: 0, velocityZ: 0, knownTarget: null,
};

const createState = () => createMatchState({
  player: { ...animal, x: -20 },
  ai: { ...animal, x: 20 },
  playerDefinition: prey,
  aiDefinition: predator,
  refuge: { x: 40, z: 75 },
  windAngle: 0,
  concealmentZones: [],
});

const snapshot: MatchInputSnapshot = {
  held: {
    playerMovement: { moveX: 1, moveZ: 0, runRequested: false },
  },
  oneShot: {
    cryRequested: false,
    manualFlairRequested: true,
  },
};

describe("advanceMatchFixedSteps", () => {
  it("does not consume commands or advance state when no tick is available", () => {
    const initial = createState();
    const result = advanceMatchFixedSteps({
      state: initial,
      snapshot,
      steps: 0,
      random: () => 1,
    });

    expect(result.state).toBe(initial);
    expect(result.executedSteps).toBe(0);
    expect(result.oneShotConsumed).toBe(false);
    expect(result.frames).toEqual([]);
  });

  it("repeats held movement across every fixed tick", () => {
    const initial = createState();
    const result = advanceMatchFixedSteps({
      state: initial,
      snapshot,
      steps: 3,
      random: () => 1,
    });

    expect(result.executedSteps).toBe(3);
    expect(result.state.player.x).toBeGreaterThan(initial.player.x);
    expect(result.state.remainingTime).toBeCloseTo(90 - 3 / 60);
    expect(result.frames).toHaveLength(3);
  });

  it("applies a one-shot manual flair on the first tick only", () => {
    const result = advanceMatchFixedSteps({
      state: createState(),
      snapshot,
      steps: 3,
      random: () => 1,
    });

    expect(result.state.flairSeconds).toBeCloseTo(3 - 3 / 60);
    expect(result.oneShotConsumed).toBe(true);
  });

  it("does not consume one-shot commands when the match is already finished", () => {
    const initial = createMatchState({
      player: { ...animal, x: 0 },
      ai: { ...animal, x: 1 },
      playerDefinition: predator,
      aiDefinition: prey,
      refuge: { x: 50, z: 75 },
      windAngle: 0,
      concealmentZones: [],
    });
    const finished = {
      ...initial,
      victory: { winner: "predator", reason: "prey-captured" } as const,
    };
    const result = advanceMatchFixedSteps({
      state: finished,
      snapshot,
      steps: 2,
      random: vi.fn(() => 1),
    });

    expect(result.state).toBe(finished);
    expect(result.executedSteps).toBe(0);
    expect(result.oneShotConsumed).toBe(false);
    expect(result.frames).toEqual([]);
  });

  it("stops immediately when a tick ends the match", () => {
    const initial = createMatchState({
      player: { ...animal, x: 0, z: 0 },
      ai: { ...animal, x: 0, z: 0 },
      playerDefinition: predator,
      aiDefinition: prey,
      refuge: { x: 50, z: 75 },
      windAngle: 0,
      concealmentZones: [],
    });
    const result = advanceMatchFixedSteps({
      state: initial,
      snapshot: {
        held: {
          playerMovement: { moveX: 0, moveZ: 0, runRequested: false },
        },
        oneShot: { cryRequested: false, manualFlairRequested: false },
      },
      steps: 5,
      random: () => 1,
    });

    expect(result.state.victory).toEqual({
      winner: "predator",
      reason: "prey-captured",
    });
    expect(result.executedSteps).toBe(1);
    expect(result.oneShotConsumed).toBe(true);
    expect(result.frames).toHaveLength(1);
  });

  it("rejects fractional or negative step counts", () => {
    const initial = createState();

    expect(() => advanceMatchFixedSteps({
      state: initial, snapshot, steps: 1.5, random: () => 1,
    })).toThrow(RangeError);
    expect(() => advanceMatchFixedSteps({
      state: initial, snapshot, steps: -1, random: () => 1,
    })).toThrow(RangeError);
  });
});
