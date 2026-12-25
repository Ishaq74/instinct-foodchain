import { describe, expect, it, vi } from "vitest";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { createMatchState } from "@/core/game/create-match-state";
import { startMatch, pauseMatch } from "@/application/match-lifecycle";
import type { MatchInputSnapshot } from "@/application/match-input";
import { FIXED_STEP_SECONDS } from "@/application/fixed-step-clock";
import { advanceClientMatchFrame } from "@/client/advance-client-match-frame";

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
const createPlaying = () => {
  const match = createMatchState({
    player: { ...animal, x: -20 },
    ai: { ...animal, x: 20 },
    playerDefinition: prey,
    aiDefinition: predator,
    refuge: { x: 40, z: 75 },
    windAngle: 0,
    concealmentZones: [],
  });
  return startMatch({ status: "menu" }, match);
};
const snapshot: MatchInputSnapshot = {
  held: {
    playerMovement: { moveX: 1, moveZ: 0, runRequested: false },
  },
  oneShot: {
    cryRequested: false,
    manualFlairRequested: true,
  },
};

describe("advanceClientMatchFrame", () => {
  it("converts elapsed time into fixed ticks and carries the remainder", () => {
    const result = advanceClientMatchFrame({
      state: createPlaying(),
      accumulatorSeconds: 0,
      elapsedSeconds: FIXED_STEP_SECONDS * 2.5,
      snapshot,
      random: () => 1,
    });

    expect(result.executedSteps).toBe(2);
    expect(result.frames).toHaveLength(2);
    expect(result.state.status).toBe("playing");
    if (result.state.status !== "playing") {
      throw new Error("Expected a playing application state.");
    }
    expect(result.state.match.remainingTime).toBeCloseTo(90 - 2 * FIXED_STEP_SECONDS);
    expect(result.accumulatorSeconds).toBeCloseTo(FIXED_STEP_SECONDS / 2);
    expect(result.oneShotConsumed).toBe(true);
  });

  it("does not consume one-shot input when elapsed time produces no tick", () => {
    const state = createPlaying();
    const result = advanceClientMatchFrame({
      state,
      accumulatorSeconds: 0,
      elapsedSeconds: FIXED_STEP_SECONDS / 4,
      snapshot,
      random: () => 1,
    });

    expect(result.state).toBe(state);
    expect(result.executedSteps).toBe(0);
    expect(result.oneShotConsumed).toBe(false);
    expect(result.accumulatorSeconds).toBeCloseTo(FIXED_STEP_SECONDS / 4);
  });

  it("does not advance or accumulate wall time while paused", () => {
    const state = pauseMatch(createPlaying());
    const result = advanceClientMatchFrame({
      state,
      accumulatorSeconds: FIXED_STEP_SECONDS / 3,
      elapsedSeconds: 10,
      snapshot,
      random: vi.fn(() => 1),
    });

    expect(result.state).toBe(state);
    expect(result.accumulatorSeconds).toBeCloseTo(FIXED_STEP_SECONDS / 3);
    expect(result.clock).toBeNull();
    expect(result.executedSteps).toBe(0);
    expect(result.oneShotConsumed).toBe(false);
  });

  it("promotes a Core victory to the finished application phase", () => {
    const match = createMatchState({
      player: { ...animal, x: 0, z: 0 },
      ai: { ...animal, x: 0, z: 0 },
      playerDefinition: predator,
      aiDefinition: prey,
      refuge: { x: 50, z: 75 },
      windAngle: 0,
      concealmentZones: [],
    });
    const state = startMatch({ status: "menu" }, match);
    const result = advanceClientMatchFrame({
      state,
      accumulatorSeconds: 0,
      elapsedSeconds: FIXED_STEP_SECONDS,
      snapshot: {
        held: {
          playerMovement: { moveX: 0, moveZ: 0, runRequested: false },
        },
        oneShot: { cryRequested: false, manualFlairRequested: false },
      },
      random: () => 1,
    });

    expect(result.state.status).toBe("finished");
    if (result.state.status !== "finished") {
      throw new Error("Expected a finished application state.");
    }
    expect(result.state.match.victory).toEqual({
      winner: "predator",
      reason: "prey-captured",
    });
    expect(result.executedSteps).toBe(1);
  });

  it("leaves the menu phase untouched", () => {
    const menu = { status: "menu" } as const;
    const result = advanceClientMatchFrame({
      state: menu,
      accumulatorSeconds: 0,
      elapsedSeconds: 1,
      snapshot,
      random: () => 1,
    });

    expect(result.state).toBe(menu);
    expect(result.clock).toBeNull();
    expect(result.frames).toEqual([]);
  });
});
