import { describe, expect, it } from "vitest";
import { advanceAnimalMovement } from "@/core/movement/advance-animal-movement";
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

const groundPredator = {
  normalSpeed: 5,
  sprintSpeed: 15,
  staminaDrain: 22,
  role: "predator",
  canFly: false,
} as const;

describe("advanceAnimalMovement", () => {
  it("advances ordinary movement, speed, and stamina together", () => {
    const result = advanceAnimalMovement({
      animal,
      definition: groundPredator,
      command: { moveX: 0, moveZ: 1, runRequested: false },
      hunger: 15,
      deltaSeconds: 1,
    });

    expect(result.animal).toMatchObject({
      z: 5,
      speed: 5,
      stamina: 56,
    });
    expect(result.hunger).toBe(15);
    expect(result.predatorDashPenaltyApplied).toBe(false);
  });

  it("advances an active dash instead of applying ordinary locomotion", () => {
    const result = advanceAnimalMovement({
      animal: {
        ...animal,
        dashRemainingSeconds: 0.5,
        velocityX: 10,
        velocityZ: 0,
      },
      definition: groundPredator,
      command: { moveX: 0, moveZ: 1, runRequested: false },
      hunger: 15,
      deltaSeconds: 0.2,
    });

    expect(result.animal.x).toBe(2);
    expect(result.animal.z).toBe(0);
    expect(result.animal.dashRemainingSeconds).toBeCloseTo(0.3);
    expect(result.animal.stamina).toBeCloseTo(51.2);
  });

  it("applies the predator dash penalty before continuous stamina recovery", () => {
    const result = advanceAnimalMovement({
      animal: {
        ...animal,
        stamina: 20,
        dashRemainingSeconds: 0.1,
        velocityX: 10,
      },
      definition: groundPredator,
      command: { moveX: 1, moveZ: 0, runRequested: false },
      hunger: 40,
      deltaSeconds: 0.5,
    });

    expect(result.hunger).toBe(54);
    expect(result.animal.stamina).toBe(5);
    expect(result.predatorDashPenaltyApplied).toBe(true);
    expect(result.animal.dashRemainingSeconds).toBe(0);
  });

  it("drains stamina for a requested sprint even during a dash", () => {
    const result = advanceAnimalMovement({
      animal: {
        ...animal,
        stamina: 50,
        dashRemainingSeconds: 1,
      },
      definition: groundPredator,
      command: { moveX: 1, moveZ: 0, runRequested: true },
      hunger: 15,
      deltaSeconds: 0.5,
    });

    expect(result.animal.stamina).toBe(39);
  });

  it("does not apply the predator penalty to a prey dash", () => {
    const result = advanceAnimalMovement({
      animal: {
        ...animal,
        dashRemainingSeconds: 0.1,
        velocityX: 10,
      },
      definition: { ...groundPredator, role: "prey" },
      command: { moveX: 0, moveZ: 0, runRequested: false },
      hunger: 40,
      deltaSeconds: 0.2,
    });

    expect(result.hunger).toBe(40);
    expect(result.animal.stamina).toBe(52.8);
    expect(result.predatorDashPenaltyApplied).toBe(false);
  });

  it("returns flyers toward altitude 14 only outside a dash", () => {
    const result = advanceAnimalMovement({
      animal: { ...animal, y: 10 },
      definition: { ...groundPredator, canFly: true },
      command: { moveX: 0, moveZ: 0, runRequested: false },
      hunger: 15,
      deltaSeconds: 0.5,
    });

    expect(result.animal.y).toBe(13);
  });

  it("clamps dash movement to the prototype's horizontal world bounds", () => {
    const result = advanceAnimalMovement({
      animal: {
        ...animal,
        x: 94,
        dashRemainingSeconds: 0.1,
        velocityX: 20,
      },
      definition: groundPredator,
      command: { moveX: 0, moveZ: 0, runRequested: false },
      hunger: 15,
      deltaSeconds: 0.2,
    });

    expect(result.animal.x).toBe(95);
    expect(result.animal.speed).toBe(5);
  });

  it("decrements action, cry, and freeze cooldowns before applying movement", () => {
    const result = advanceAnimalMovement({
      animal: {
        ...animal,
        actionCooldownSeconds: 0.2,
        cryCooldownSeconds: 0.4,
        frozenRemainingSeconds: 0.2,
      },
      definition: groundPredator,
      command: { moveX: 0, moveZ: 1, runRequested: false },
      hunger: 15,
      deltaSeconds: 0.2,
    });

    expect(result.animal.actionCooldownSeconds).toBe(0);
    expect(result.animal.cryCooldownSeconds).toBeCloseTo(0.2);
    expect(result.animal.frozenRemainingSeconds).toBe(0);
    expect(result.animal.z).toBe(1);
  });

  it("keeps a frozen animal still while retaining its stamina intent", () => {
    const result = advanceAnimalMovement({
      animal: { ...animal, frozenRemainingSeconds: 1 },
      definition: groundPredator,
      command: { moveX: 1, moveZ: 0, runRequested: true },
      hunger: 15,
      deltaSeconds: 0.2,
    });

    expect(result.animal.x).toBe(0);
    expect(result.animal.speed).toBe(0);
    expect(result.animal.stamina).toBeCloseTo(45.6);
  });

  it("preserves unrelated animal fields and does not mutate the input", () => {
    const extendedAnimal = { ...animal, speciesId: "lioness" };
    const result = advanceAnimalMovement({
      animal: extendedAnimal,
      definition: groundPredator,
      command: { moveX: 0, moveZ: 0, runRequested: false },
      hunger: 15,
      deltaSeconds: 0.2,
    });

    expect(result.animal.speciesId).toBe("lioness");
    expect(extendedAnimal).toEqual({ ...animal, speciesId: "lioness" });
  });
});
