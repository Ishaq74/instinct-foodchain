import { describe, expect, it } from "vitest";
import { advanceDash } from "@/core/movement/advance-dash";

const baseInput = {
  x: 2,
  y: 14,
  z: -3,
  velocityX: 10,
  velocityY: -5,
  velocityZ: 4,
  remainingSeconds: 1,
  deltaSeconds: 0.2,
  isFlying: false,
  isPredator: true,
} as const;

describe("advanceDash", () => {
  it("advances horizontal position using the full frame delta", () => {
    expect(advanceDash(baseInput)).toEqual({
      x: 4,
      y: 14,
      z: -2.2,
      remainingSeconds: 0.8,
      hasEnded: false,
      shouldApplyPredatorDashPenalty: false,
    });
  });

  it("ends a dash when its remaining duration reaches zero", () => {
    const result = advanceDash({
      ...baseInput,
      remainingSeconds: 0.1,
      deltaSeconds: 0.2,
    });

    expect(result.remainingSeconds).toBe(0);
    expect(result.hasEnded).toBe(true);
    expect(result.shouldApplyPredatorDashPenalty).toBe(true);
    // The prototype still applies the full frame's displacement.
    expect(result.x).toBe(4);
  });

  it("does not classify a prey dash as a failed predator attack", () => {
    const result = advanceDash({
      ...baseInput,
      isPredator: false,
      remainingSeconds: 0.1,
    });

    expect(result.hasEnded).toBe(true);
    expect(result.shouldApplyPredatorDashPenalty).toBe(false);
  });

  it("updates altitude for a flying predator and clamps it to 0.3", () => {
    const result = advanceDash({
      ...baseInput,
      y: 1,
      velocityY: -10,
      isFlying: true,
    });

    expect(result.y).toBe(0.3);
    expect(result.hasEnded).toBe(true);
    expect(result.shouldApplyPredatorDashPenalty).toBe(true);
  });

  it("ends a flying predator dash when its duration expires above the ground", () => {
    const result = advanceDash({
      ...baseInput,
      remainingSeconds: 0.1,
      isFlying: true,
    });

    expect(result.y).toBe(13);
    expect(result.hasEnded).toBe(true);
    expect(result.shouldApplyPredatorDashPenalty).toBe(true);
  });

  it("does not change altitude for a non-flying or non-predator dash", () => {
    const result = advanceDash({
      ...baseInput,
      isFlying: true,
      isPredator: false,
    });

    expect(result.y).toBe(14);
    expect(result.hasEnded).toBe(false);
  });

  it("preserves the prototype floor check for a flying animal already at 0.3", () => {
    const result = advanceDash({
      ...baseInput,
      y: 0.3,
      isFlying: true,
      isPredator: false,
    });

    expect(result.hasEnded).toBe(true);
    expect(result.remainingSeconds).toBe(0);
    expect(result.shouldApplyPredatorDashPenalty).toBe(false);
  });

  it("does not apply world bounds or gameplay penalties", () => {
    const result = advanceDash({
      ...baseInput,
      x: 94,
      velocityX: 20,
      remainingSeconds: 0.1,
    });

    expect(result.x).toBe(98);
    expect(result.shouldApplyPredatorDashPenalty).toBe(true);
  });
});
