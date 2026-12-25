import { describe, expect, it } from "vitest";
import { applyCry } from "@/core/game/apply-cry";

const animal = {
  x: 2,
  z: 3,
  cryCooldownSeconds: 0,
  stamina: 75,
};

const opponent = {
  x: 10,
  z: 3,
  frozenRemainingSeconds: 0,
  knownTarget: null,
  stamina: 60,
};

describe("applyCry", () => {
  it("sets the cry cooldown to eight seconds", () => {
    const result = applyCry({
      animal,
      opponent,
      definition: { id: "gazelle" },
      flairSeconds: 0,
    });

    expect(result.animal.cryCooldownSeconds).toBe(8);
    expect(result.emitted).toBe(true);
  });

  it("does not emit another cry while the cooldown is active", () => {
    const coolingAnimal = { ...animal, cryCooldownSeconds: 0.01 };
    const result = applyCry({
      animal: coolingAnimal,
      opponent,
      definition: { id: "lioness" },
      flairSeconds: 1,
    });

    expect(result).toEqual({
      animal: coolingAnimal,
      opponent,
      flairSeconds: 1,
      emitted: false,
    });
  });

  it("extends flair to two seconds without shortening a longer signal", () => {
    const short = applyCry({
      animal,
      opponent,
      definition: { id: "gazelle" },
      flairSeconds: 0.5,
    });
    const long = applyCry({
      animal,
      opponent,
      definition: { id: "gazelle" },
      flairSeconds: 3,
    });

    expect(short.flairSeconds).toBe(2);
    expect(long.flairSeconds).toBe(3);
  });

  it("reveals the caller's current position to the opponent", () => {
    const result = applyCry({
      animal,
      opponent: {
        ...opponent,
        knownTarget: { x: -5, z: -6, age: 1.2 },
      },
      definition: { id: "gazelle" },
      flairSeconds: 0,
    });

    expect(result.opponent.knownTarget).toEqual({
      x: 2,
      z: 3,
      age: 0,
    });
  });

  it("freezes a nearby opponent when the lioness cries", () => {
    const result = applyCry({
      animal,
      opponent,
      definition: { id: "lioness" },
      flairSeconds: 0,
    });

    expect(result.opponent.frozenRemainingSeconds).toBe(0.8);
  });

  it("does not freeze at the strict fourteen-unit boundary", () => {
    const result = applyCry({
      animal: { ...animal, x: 0, z: 0 },
      opponent: { ...opponent, x: 14, z: 0 },
      definition: { id: "lioness" },
      flairSeconds: 0,
    });

    expect(result.opponent.frozenRemainingSeconds).toBe(0);
  });

  it("does not freeze an opponent when another species cries", () => {
    const result = applyCry({
      animal,
      opponent,
      definition: { id: "cheetah" },
      flairSeconds: 0,
    });

    expect(result.opponent.frozenRemainingSeconds).toBe(0);
  });

  it("preserves an existing freeze when the cry does not apply a new one", () => {
    const result = applyCry({
      animal,
      opponent: { ...opponent, frozenRemainingSeconds: 0.4 },
      definition: { id: "gazelle" },
      flairSeconds: 0,
    });

    expect(result.opponent.frozenRemainingSeconds).toBe(0.4);
  });

  it("preserves unrelated animal and opponent properties", () => {
    const result = applyCry({
      animal,
      opponent,
      definition: { id: "gazelle" },
      flairSeconds: 0,
    });

    expect(result.animal.stamina).toBe(75);
    expect(result.opponent.stamina).toBe(60);
  });

  it("does not mutate the input states", () => {
    const originalAnimal = { ...animal };
    const originalOpponent = { ...opponent };

    applyCry({
      animal,
      opponent,
      definition: { id: "lioness" },
      flairSeconds: 0,
    });

    expect(animal).toEqual(originalAnimal);
    expect(opponent).toEqual(originalOpponent);
  });
});
