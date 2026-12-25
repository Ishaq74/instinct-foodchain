import { describe, expect, it } from "vitest";
import { calculateStamina } from "@/core/movement/calculate-stamina";

const baseInput = {
  stamina: 50,
  staminaDrain: 22,
  isRunning: false,
  hasMovementInput: false,
  deltaSeconds: 1,
} as const;

describe("calculateStamina", () => {
  it("drains the species stamina rate while running", () => {
    expect(
      calculateStamina({
        ...baseInput,
        isRunning: true,
        hasMovementInput: true,
        deltaSeconds: 0.5,
      }),
    ).toBe(39);
  });

  it("recovers 6 stamina per second while moving without running", () => {
    expect(
      calculateStamina({
        ...baseInput,
        hasMovementInput: true,
        deltaSeconds: 0.5,
      }),
    ).toBe(53);
  });

  it("recovers 14 stamina per second while idle", () => {
    expect(
      calculateStamina({
        ...baseInput,
        deltaSeconds: 0.5,
      }),
    ).toBe(57);
  });

  it("uses the running drain when running and movement input are both true", () => {
    expect(
      calculateStamina({
        ...baseInput,
        isRunning: true,
        hasMovementInput: true,
      }),
    ).toBe(28);
  });

  it("clamps stamina to the maximum of 100", () => {
    expect(
      calculateStamina({
        ...baseInput,
        stamina: 99,
        hasMovementInput: false,
      }),
    ).toBe(100);
  });

  it("clamps stamina to the minimum of 0", () => {
    expect(
      calculateStamina({
        ...baseInput,
        stamina: 5,
        isRunning: true,
      }),
    ).toBe(0);
  });
});
