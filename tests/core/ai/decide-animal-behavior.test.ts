import { describe, expect, it } from "vitest";
import { decideAnimalBehavior } from "@/core/ai/decide-animal-behavior";
import type {
  BehaviorAnimal,
  BehaviorInput,
} from "@/core/ai/decide-animal-behavior";

const animal: BehaviorAnimal = {
  x: 0,
  y: 0,
  z: 0,
  angle: 0,
  stamina: 50,
  speed: 0,
  dashRemainingSeconds: 0,
  knownTarget: null,
};

const opponent = {
  x: 40,
  y: 0,
  z: 0,
  speed: 0,
  canFly: false,
  dashRemainingSeconds: 0,
};

const predator = {
  role: "predator",
  canFly: false,
  visionRange: 1,
} as const;

const prey = {
  ...predator,
  role: "prey",
} as const;

const baseInput: BehaviorInput = {
  animal,
  opponent,
  definition: predator,
  refuge: { x: 0, z: 75 },
  windAngle: 0,
  concealmentZones: [],
  deltaSeconds: 0.1,
};

describe("decideAnimalBehavior", () => {
  it("ages a newly detected target during the same frame", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      opponent: { ...opponent, x: 0.5 },
      definition: { ...predator, visionRange: 10 },
    });

    expect(result.knownTarget).toEqual({
      x: 0.5,
      z: 0,
      age: 0.1,
    });
  });

  it("uses the last known target position for a predator", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      animal: {
        ...animal,
        knownTarget: { x: 12, z: 8, age: 0.2 },
      },
    });

    expect(result.movement).toEqual({
      moveX: 12,
      moveZ: 8,
      runRequested: false,
    });
    expect(result.knownTarget).toMatchObject({
      x: 12,
      z: 8,
    });
    expect(result.knownTarget?.age).toBeCloseTo(0.3);
  });

  it("uses the refuge fallback when a predator has no known target", () => {
    const result = decideAnimalBehavior(baseInput);

    expect(result.movement).toEqual({
      moveX: 0,
      moveZ: 50,
      runRequested: false,
    });
  });

  it("requests a sprint for a predator near a known target", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      opponent: { ...opponent, x: 20 },
      animal: {
        ...animal,
        knownTarget: { x: 20, z: 0, age: 0.2 },
      },
    });

    expect(result.movement.runRequested).toBe(true);
  });

  it("clears an old nearby memory after calculating this frame's goal", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      animal: {
        ...animal,
        knownTarget: { x: 1, z: 0, age: 1 },
      },
    });

    expect(result.knownTarget).toBeNull();
    expect(result.movement.moveX).toBe(1);
  });

  it("exposes a predator attack opportunity without rolling randomness", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      opponent: { ...opponent, x: 5 },
      animal: {
        ...animal,
        stamina: 40,
        knownTarget: { x: 5, z: 0, age: 0 },
      },
      deltaSeconds: 0.05,
    });

    expect(result.actionOpportunity).toEqual({
      kind: "predator-attack",
      probabilityThreshold: 0.1,
      directionX: 1,
      directionY: 0,
      directionZ: 0,
    });
  });

  it("does not produce a NaN attack direction for a coincident ground target", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      opponent: { ...opponent, x: 0 },
      animal: {
        ...animal,
        stamina: 40,
        knownTarget: { x: 0, z: 0, age: 0 },
      },
    });

    expect(result.actionOpportunity).toBeNull();
  });

  it("moves a prey toward the refuge when it has no recent memory", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      definition: prey,
    });

    expect(result.movement).toEqual({
      moveX: 0,
      moveZ: 1,
      runRequested: false,
    });
  });

  it("adds a flee vector to the refuge direction for a recent target", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      definition: prey,
      animal: {
        ...animal,
        knownTarget: { x: 0, z: 10, age: 0.5 },
      },
    });

    expect(result.movement.moveX).toBeCloseTo(0);
    expect(result.movement.moveZ).toBeCloseTo(-4 / 3);
    expect(result.movement.runRequested).toBe(true);
  });

  it("does not flee from a memory that is at least two seconds old", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      definition: prey,
      animal: {
        ...animal,
        knownTarget: { x: 0, z: 10, age: 1.9 },
      },
      deltaSeconds: 0.1,
    });

    expect(result.movement).toEqual({
      moveX: 0,
      moveZ: 1,
      runRequested: false,
    });
  });

  it("exposes a prey dodge opportunity only for a nearby active opponent dash", () => {
    const result = decideAnimalBehavior({
      ...baseInput,
      definition: prey,
      opponent: { ...opponent, x: 5, dashRemainingSeconds: 0.2 },
      deltaSeconds: 0.05,
    });

    expect(result.actionOpportunity).toEqual({
      kind: "prey-dodge",
      probabilityThreshold: 0.25,
    });
  });

  it("preserves the known target when no detection or forgetting occurs", () => {
    const knownTarget = { x: 12, z: 8, age: 0.2 };
    const result = decideAnimalBehavior({
      ...baseInput,
      animal: { ...animal, knownTarget },
    });

    expect(result.knownTarget).toMatchObject({
      x: 12,
      z: 8,
    });
    expect(result.knownTarget?.age).toBeCloseTo(0.3);
    expect(knownTarget.age).toBe(0.2);
  });
});
