import { describe, expect, it } from "vitest";
import { initializeAction } from "@/core/movement/initialize-action";

const baseInput = {
  stamina: 100,
  cooldown: 0,
  isPredator: true,
  isFlying: false,
  directionX: 3,
  directionY: 0,
  directionZ: 4,
  heading: 0,
  dodgeSide: 1,
} as const;

describe("initializeAction", () => {
  it("rejects an action while its cooldown is active", () => {
    expect(
      initializeAction({ ...baseInput, cooldown: 0.01 }),
    ).toBeNull();
  });

  it("rejects an action below 15 stamina", () => {
    expect(
      initializeAction({ ...baseInput, stamina: 14.99 }),
    ).toBeNull();
  });

  it("accepts an action at exactly 15 stamina and applies shared costs", () => {
    expect(
      initializeAction({ ...baseInput, stamina: 15 }),
    ).toEqual({
      kind: "ground-predator-dash",
      staminaAfter: 0,
      cooldownAfter: 1.5,
      dashDuration: 0.45,
      velocityX: 12.6,
      velocityZ: 16.8,
    });
  });

  it("normalizes the ground predator direction and uses speed 21", () => {
    const result = initializeAction(baseInput);

    expect(result).toMatchObject({
      kind: "ground-predator-dash",
      dashDuration: 0.45,
      velocityX: 12.6,
      velocityZ: 16.8,
    });
  });

  it("keeps a zero horizontal direction at zero without dividing by zero", () => {
    const result = initializeAction({
      ...baseInput,
      directionX: 0,
      directionZ: 0,
    });

    expect(result).toMatchObject({
      kind: "ground-predator-dash",
      velocityX: 0,
      velocityZ: 0,
    });
  });

  it("initializes a flying predator dash with a downward vertical minimum", () => {
    expect(
      initializeAction({
        ...baseInput,
        isFlying: true,
        directionX: 0.6,
        directionY: 0.2,
        directionZ: 0.8,
      }),
    ).toEqual({
      kind: "flying-predator-dash",
      staminaAfter: 85,
      cooldownAfter: 1.5,
      dashDuration: 1.1,
      velocityX: 18,
      velocityY: -7.5,
      velocityZ: 24,
    });
  });

  it("preserves a steeper downward direction for a flying predator", () => {
    const result = initializeAction({
      ...baseInput,
      isFlying: true,
      directionY: -0.5,
    });

    expect(result?.kind).toBe("flying-predator-dash");
    if (result?.kind === "flying-predator-dash") {
      expect(result.velocityY).toBe(-15);
    }
  });

  it("uses the positive dodge side for a prey", () => {
    expect(
      initializeAction({
        ...baseInput,
        isPredator: false,
        heading: 0,
        dodgeSide: 1,
      }),
    ).toEqual({
      kind: "prey-dodge",
      staminaAfter: 85,
      cooldownAfter: 1.5,
      dashDuration: 0.25,
      velocityX: -15,
      velocityZ: 7.5,
    });
  });

  it("uses the negative dodge side for a prey", () => {
    expect(
      initializeAction({
        ...baseInput,
        isPredator: false,
        heading: 0,
        dodgeSide: -1,
      }),
    ).toEqual({
      kind: "prey-dodge",
      staminaAfter: 85,
      cooldownAfter: 1.5,
      dashDuration: 0.25,
      velocityX: 15,
      velocityZ: 7.5,
    });
  });
});
