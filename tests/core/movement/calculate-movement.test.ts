import { describe, expect, it } from "vitest";
import { calculateMovement } from "@/core/movement/calculate-movement";

const baseInput = {
  x: 0,
  z: 0,
  angle: 0,
  stamina: 100,
  normalSpeed: 5,
  sprintSpeed: 15,
  moveX: 0,
  moveZ: 0,
  runRequested: false,
  isFrozen: false,
  deltaSeconds: 1,
} as const;

describe("calculateMovement", () => {
  it("does not move when the input direction is zero", () => {
    expect(calculateMovement(baseInput)).toEqual({
      x: 0,
      z: 0,
      angle: 0,
      speed: 0,
      isRunning: false,
      hasMovementInput: false,
    });
  });

  it("normalizes the direction before applying walking speed", () => {
    const result = calculateMovement({
      ...baseInput,
      moveX: 3,
      moveZ: 4,
    });

    expect(result.x).toBeCloseTo(3);
    expect(result.z).toBeCloseTo(4);
    expect(result.speed).toBeCloseTo(5);
    expect(result.angle).toBeCloseTo(Math.atan2(3, 4));
  });

  it("uses sprint speed when sprint is requested and stamina is above 1", () => {
    const result = calculateMovement({
      ...baseInput,
      stamina: 1.01,
      moveZ: 1,
      runRequested: true,
    });

    expect(result.z).toBe(15);
    expect(result.speed).toBe(15);
    expect(result.isRunning).toBe(true);
  });

  it("does not sprint when stamina is exactly 1", () => {
    const result = calculateMovement({
      ...baseInput,
      stamina: 1,
      moveZ: 1,
      runRequested: true,
    });

    expect(result.z).toBe(3);
    expect(result.isRunning).toBe(false);
  });

  it("uses normal speed at exactly 5 stamina", () => {
    const result = calculateMovement({
      ...baseInput,
      stamina: 5,
      moveZ: 1,
    });

    expect(result.z).toBe(5);
  });

  it("reduces normal speed to 60 percent below 5 stamina", () => {
    const result = calculateMovement({
      ...baseInput,
      stamina: 4.99,
      moveZ: 1,
    });

    expect(result.z).toBe(3);
  });

  it("does not move while frozen but preserves the sprint decision", () => {
    const result = calculateMovement({
      ...baseInput,
      moveX: 1,
      runRequested: true,
      isFrozen: true,
    });

    expect(result.x).toBe(0);
    expect(result.speed).toBe(0);
    expect(result.isRunning).toBe(true);
    expect(result.hasMovementInput).toBe(true);
  });

  it("clamps both horizontal coordinates to the prototype's world bounds", () => {
    const result = calculateMovement({
      ...baseInput,
      x: 94,
      z: -94,
      moveX: 1,
      moveZ: -1,
    });

    expect(result.x).toBe(95);
    expect(result.z).toBe(-95);
  });

  it("calculates speed from the actual displacement after boundary clamping", () => {
    const result = calculateMovement({
      ...baseInput,
      x: 94,
      moveX: 1,
    });

    expect(result.x).toBe(95);
    expect(result.speed).toBe(1);
  });

  it("keeps the previous angle when movement is blocked or absent", () => {
    const result = calculateMovement({
      ...baseInput,
      angle: 1.25,
      moveX: 1,
      isFrozen: true,
    });

    expect(result.angle).toBe(1.25);
  });
});
