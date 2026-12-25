import { describe, expect, it } from "vitest";
import { advanceAnimalFrame } from "@/core/movement/advance-animal-frame";
import type { AnimalMovementState } from "@/core/movement/advance-animal-movement";

const animal: AnimalMovementState = {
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
};

const predator = {
  normalSpeed: 5,
  sprintSpeed: 15,
  staminaDrain: 22,
  role: "predator",
  canFly: false,
} as const;

const prey = {
  ...predator,
  role: "prey",
} as const;

const noMovement = { moveX: 0, moveZ: 0, runRequested: false };

describe("advanceAnimalFrame", () => {
  it("initializes a predator dash before advancing it in the same frame", () => {
    const result = advanceAnimalFrame({
      animal,
      definition: predator,
      movement: noMovement,
      action: {
        kind: "predator-attack",
        directionX: 1,
        directionY: 0,
        directionZ: 0,
      },
      hunger: 15,
      deltaSeconds: 0.1,
    });

    expect(result.action).toMatchObject({
      kind: "ground-predator-dash",
      staminaAfter: 35,
      cooldownAfter: 1.5,
      dashDuration: 0.45,
    });
    expect(result.animal).toMatchObject({
      x: 2.1,
      stamina: 36.4,
      actionCooldownSeconds: 1.4,
      dashRemainingSeconds: 0.35,
      velocityX: 21,
    });
  });

  it("rejects an action using the cooldown value from before this frame", () => {
    const result = advanceAnimalFrame({
      animal: { ...animal, actionCooldownSeconds: 0.1 },
      definition: predator,
      movement: { moveX: 0, moveZ: 1, runRequested: false },
      action: {
        kind: "predator-attack",
        directionX: 1,
        directionY: 0,
        directionZ: 0,
      },
      hunger: 15,
      deltaSeconds: 0.2,
    });

    expect(result.action).toBeNull();
    expect(result.animal.actionCooldownSeconds).toBe(0);
    expect(result.animal.dashRemainingSeconds).toBe(0);
    expect(result.animal.z).toBe(1);
    expect(result.animal.stamina).toBeCloseTo(51.2);
  });

  it("does not apply action costs when stamina is below the threshold", () => {
    const result = advanceAnimalFrame({
      animal: { ...animal, stamina: 14 },
      definition: predator,
      movement: noMovement,
      action: {
        kind: "predator-attack",
        directionX: 1,
        directionY: 0,
        directionZ: 0,
      },
      hunger: 15,
      deltaSeconds: 0.1,
    });

    expect(result.action).toBeNull();
    expect(result.animal.stamina).toBeCloseTo(15.4);
    expect(result.animal.dashRemainingSeconds).toBe(0);
  });

  it("initializes a prey dodge from its current heading and advances it", () => {
    const result = advanceAnimalFrame({
      animal: { ...animal, angle: Math.PI / 2 },
      definition: prey,
      movement: noMovement,
      action: { kind: "prey-dodge", dodgeSide: 1 },
      hunger: 15,
      deltaSeconds: 0.1,
    });

    expect(result.action?.kind).toBe("prey-dodge");
    expect(result.animal.dashRemainingSeconds).toBeCloseTo(0.15);
    expect(result.animal.stamina).toBeCloseTo(36.4);
    expect(result.animal.x).toBeCloseTo(0.75);
    expect(result.animal.z).toBeCloseTo(1.5);
  });

  it("uses the flying predator action's vertical velocity during the same frame", () => {
    const result = advanceAnimalFrame({
      animal: { ...animal, y: 5 },
      definition: { ...predator, canFly: true },
      movement: noMovement,
      action: {
        kind: "predator-attack",
        directionX: 0,
        directionY: -0.5,
        directionZ: 1,
      },
      hunger: 15,
      deltaSeconds: 0.2,
    });

    expect(result.action?.kind).toBe("flying-predator-dash");
    expect(result.animal.y).toBe(2);
    expect(result.animal.z).toBe(6);
    expect(result.animal.dashRemainingSeconds).toBeCloseTo(0.9);
  });

  it("rejects a predator action request for a prey definition", () => {
    expect(() =>
      advanceAnimalFrame({
        animal,
        definition: prey,
        movement: noMovement,
        action: {
          kind: "predator-attack",
          directionX: 1,
          directionY: 0,
          directionZ: 0,
        },
        hunger: 15,
        deltaSeconds: 0.1,
      }),
    ).toThrow("A predator attack requires a predator definition.");
  });

  it("preserves unrelated animal fields through action and movement", () => {
    const extendedAnimal = { ...animal, speciesId: "lioness" };
    const result = advanceAnimalFrame({
      animal: extendedAnimal,
      definition: predator,
      movement: noMovement,
      action: {
        kind: "predator-attack",
        directionX: 1,
        directionY: 0,
        directionZ: 0,
      },
      hunger: 15,
      deltaSeconds: 0.1,
    });

    expect(result.animal.speciesId).toBe("lioness");
  });
});
