import { describe, expect, it } from "vitest";
import { advanceAnimalAiFrame } from "@/core/ai/advance-animal-ai-frame";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";

const animal: AiControlledAnimal = {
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
  knownTarget: null,
};

const predator = {
  role: "predator",
  canFly: false,
  visionRange: 1,
  normalSpeed: 5,
  sprintSpeed: 15,
  staminaDrain: 22,
} as const;

const prey = {
  ...predator,
  role: "prey",
} as const;

const distantOpponent = {
  x: 40,
  y: 0,
  z: 0,
  speed: 0,
  canFly: false,
  dashRemainingSeconds: 0,
};

const baseInput = {
  animal,
  opponent: distantOpponent,
  definition: predator,
  refuge: { x: 0, z: 75 },
  windAngle: 0,
  concealmentZones: [],
  hunger: 15,
  deltaSeconds: 0.05,
  random: () => 0,
};

describe("advanceAnimalAiFrame", () => {
  it("does not consume randomness when there is no action opportunity", () => {
    let randomCalls = 0;
    const result = advanceAnimalAiFrame({
      ...baseInput,
      random: () => {
        randomCalls += 1;
        return 0;
      },
    });

    expect(randomCalls).toBe(0);
    expect(result.action).toBeNull();
    expect(result.animal.z).toBeCloseTo(0.25);
  });

  it("uses one probability roll before starting an eligible predator attack", () => {
    let randomCalls = 0;
    const result = advanceAnimalAiFrame({
      ...baseInput,
      animal: {
        ...animal,
        stamina: 40,
        knownTarget: { x: 5, z: 0, age: 0 },
      },
      opponent: { ...distantOpponent, x: 5 },
      random: () => {
        randomCalls += 1;
        return 0;
      },
    });

    expect(randomCalls).toBe(1);
    expect(result.action?.kind).toBe("ground-predator-dash");
    expect(result.animal.dashRemainingSeconds).toBeCloseTo(0.4);
    expect(result.animal.x).toBeCloseTo(1.05);
    expect(result.animal.stamina).toBeCloseTo(23.9);
  });

  it("does not start a predator attack when its probability roll fails", () => {
    let randomCalls = 0;
    const result = advanceAnimalAiFrame({
      ...baseInput,
      animal: {
        ...animal,
        stamina: 40,
        knownTarget: { x: 5, z: 0, age: 0 },
      },
      opponent: { ...distantOpponent, x: 5 },
      random: () => {
        randomCalls += 1;
        return 0.9;
      },
    });

    expect(randomCalls).toBe(1);
    expect(result.action).toBeNull();
    expect(result.animal.dashRemainingSeconds).toBe(0);
  });

  it("still consumes the predator probability roll when its cooldown blocks the action", () => {
    let randomCalls = 0;
    const result = advanceAnimalAiFrame({
      ...baseInput,
      animal: {
        ...animal,
        stamina: 40,
        actionCooldownSeconds: 0.1,
        knownTarget: { x: 5, z: 0, age: 0 },
      },
      opponent: { ...distantOpponent, x: 5 },
      random: () => {
        randomCalls += 1;
        return 0;
      },
    });

    expect(randomCalls).toBe(1);
    expect(result.action).toBeNull();
    expect(result.animal.actionCooldownSeconds).toBeCloseTo(0.05);
  });

  it("uses a probability roll and then a side roll for an eligible prey dodge", () => {
    const randomValues = [0, 0.2];
    let randomCalls = 0;
    const result = advanceAnimalAiFrame({
      ...baseInput,
      definition: prey,
      opponent: { ...distantOpponent, x: 5, dashRemainingSeconds: 0.2 },
      random: () => {
        const value = randomValues[randomCalls];
        randomCalls += 1;
        return value;
      },
    });

    expect(randomCalls).toBe(2);
    expect(result.action?.kind).toBe("prey-dodge");
    expect(result.animal.dashRemainingSeconds).toBeCloseTo(0.2);
    expect(result.animal.x).toBeCloseTo(-0.75);
    expect(result.animal.z).toBeCloseTo(0.375);
    expect(result.animal.stamina).toBeCloseTo(35.3);
  });

  it("does not draw a dodge side when the action cooldown blocks the action", () => {
    let randomCalls = 0;
    const result = advanceAnimalAiFrame({
      ...baseInput,
      animal: { ...animal, actionCooldownSeconds: 0.1 },
      definition: prey,
      opponent: { ...distantOpponent, x: 5, dashRemainingSeconds: 0.2 },
      random: () => {
        randomCalls += 1;
        return 0;
      },
    });

    expect(randomCalls).toBe(1);
    expect(result.action).toBeNull();
    expect(result.animal.actionCooldownSeconds).toBeCloseTo(0.05);
  });

  it("does not draw a dodge side when stamina blocks the action", () => {
    let randomCalls = 0;
    const result = advanceAnimalAiFrame({
      ...baseInput,
      animal: { ...animal, stamina: 14 },
      definition: prey,
      opponent: { ...distantOpponent, x: 5, dashRemainingSeconds: 0.2 },
      random: () => {
        randomCalls += 1;
        return 0;
      },
    });

    expect(randomCalls).toBe(1);
    expect(result.action).toBeNull();
    expect(result.animal.dashRemainingSeconds).toBe(0);
  });

  it("stores the behavior decision's updated target memory in the returned animal", () => {
    const result = advanceAnimalAiFrame({
      ...baseInput,
      animal: { ...animal, knownTarget: { x: 40, z: 0, age: 0.2 } },
    });

    expect(result.animal.knownTarget).toEqual({
      x: 40,
      z: 0,
      age: 0.25,
    });
  });
});
