import { describe, expect, it } from "vitest";
import { evaluateVictory } from "@/core/game/evaluate-victory";
import type { VictoryInput } from "@/core/game/evaluate-victory";

const baseInput: VictoryInput = {
  predator: {
    x: 0,
    y: 0,
    z: 0,
    dashRemainingSeconds: 0,
  },
  prey: {
    x: 5,
    y: 0,
    z: 0,
    dashRemainingSeconds: 0,
  },
  refuge: { x: 40, z: 40 },
  remainingTime: 30,
  predatorHunger: 50,
};

describe("evaluateVictory", () => {
  it("captures a grounded prey within the normal capture distance", () => {
    const result = evaluateVictory({
      ...baseInput,
      prey: { ...baseInput.prey, x: 1 },
    });

    expect(result).toEqual({
      winner: "predator",
      reason: "prey-captured",
    });
  });

  it("uses the larger capture distance while the predator is dashing", () => {
    const result = evaluateVictory({
      ...baseInput,
      predator: { ...baseInput.predator, dashRemainingSeconds: 0.1 },
      prey: { ...baseInput.prey, x: 1.5 },
    });

    expect(result).toEqual({
      winner: "predator",
      reason: "prey-captured",
    });
  });

  it("does not capture at the strict distance boundary", () => {
    const result = evaluateVictory({
      ...baseInput,
      prey: { ...baseInput.prey, x: 1.1 },
    });

    expect(result).toBeNull();
  });

  it("requires the vertical difference to be strictly below 1.8", () => {
    const result = evaluateVictory({
      ...baseInput,
      predator: { ...baseInput.predator, y: 0 },
      prey: { ...baseInput.prey, x: 1, y: 1.8 },
    });

    expect(result).toBeNull();
  });

  it("does not capture a prey while its dodge dash is active", () => {
    const result = evaluateVictory({
      ...baseInput,
      prey: {
        ...baseInput.prey,
        x: 0.5,
        dashRemainingSeconds: 0.01,
      },
    });

    expect(result).toBeNull();
  });

  it("lets a capture take priority over refuge, timeout, and hunger", () => {
    const result = evaluateVictory({
      ...baseInput,
      predator: { ...baseInput.predator, dashRemainingSeconds: 0.1 },
      prey: { ...baseInput.prey, x: 1, z: 0 },
      refuge: { x: 1, z: 0 },
      remainingTime: 0,
      predatorHunger: 100,
    });

    expect(result).toEqual({
      winner: "predator",
      reason: "prey-captured",
    });
  });

  it("lets refuge take priority over timeout and hunger", () => {
    const result = evaluateVictory({
      ...baseInput,
      prey: { ...baseInput.prey, x: 41, z: 40 },
      refuge: { x: 40, z: 40 },
      remainingTime: 0,
      predatorHunger: 100,
    });

    expect(result).toEqual({
      winner: "prey",
      reason: "prey-reached-refuge",
    });
  });

  it("lets timeout take priority over predator hunger", () => {
    const result = evaluateVictory({
      ...baseInput,
      remainingTime: 0,
      predatorHunger: 100,
    });

    expect(result).toEqual({
      winner: "prey",
      reason: "time-expired",
    });
  });

  it("ends in the prey's favor when predator hunger reaches 100", () => {
    const result = evaluateVictory({
      ...baseInput,
      predatorHunger: 100,
    });

    expect(result).toEqual({
      winner: "prey",
      reason: "predator-starved",
    });
  });

  it("does not end the game while no condition is met", () => {
    expect(evaluateVictory(baseInput)).toBeNull();
  });
});
