import { describe, expect, it } from "vitest";
import { applyActionToState } from "@/core/movement/apply-action-to-state";
import type { ActionInitializationResult } from "@/core/movement/initialize-action";

const animal = {
  id: "lioness",
  x: 12,
  y: 0,
  z: -4,
  angle: 1.2,
  stamina: 80,
  actionCooldownSeconds: 0,
  dashRemainingSeconds: 0,
  velocityX: 0,
  velocityY: 3,
  velocityZ: 0,
};

const groundDash: ActionInitializationResult = {
  kind: "ground-predator-dash",
  staminaAfter: 65,
  cooldownAfter: 1.5,
  dashDuration: 0.45,
  velocityX: 12.6,
  velocityZ: 16.8,
};

describe("applyActionToState", () => {
  it("applies shared action state and horizontal dash velocity", () => {
    expect(applyActionToState(animal, groundDash)).toEqual({
      ...animal,
      stamina: 65,
      actionCooldownSeconds: 1.5,
      dashRemainingSeconds: 0.45,
      velocityX: 12.6,
      velocityZ: 16.8,
      velocityY: 3,
    });
  });

  it("applies vertical velocity only for a flying predator dash", () => {
    const flyingDash: ActionInitializationResult = {
      kind: "flying-predator-dash",
      staminaAfter: 65,
      cooldownAfter: 1.5,
      dashDuration: 1.1,
      velocityX: 18,
      velocityY: -7.5,
      velocityZ: 24,
    };

    expect(applyActionToState(animal, flyingDash).velocityY).toBe(-7.5);
  });

  it("preserves unrelated animal properties", () => {
    const result = applyActionToState(animal, groundDash);

    expect(result).toMatchObject({
      id: "lioness",
      x: 12,
      y: 0,
      z: -4,
      angle: 1.2,
    });
  });

  it("does not mutate the original animal state", () => {
    const original = { ...animal };

    applyActionToState(animal, groundDash);

    expect(animal).toEqual(original);
  });
});
