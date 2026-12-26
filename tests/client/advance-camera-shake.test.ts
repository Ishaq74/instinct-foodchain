import { describe, expect, it } from "vitest";
import { advanceCameraShake } from "@/client/camera/advance-camera-shake";

describe("advanceCameraShake", () => {
  it("uses the prototype's dt-scaled probability and damps a new impulse per frame", () => {
    const shake = advanceCameraShake({
      intensity: 0,
      deltaSeconds: 0.05,
      speed: 8,
      isFlying: false,
      triggerRandom: 0.44,
      offsetRandom: 0.75,
    });

    expect(shake.intensity).toBeCloseTo(0.051);
    expect(shake.offset).toBeCloseTo(0.0255);
  });

  it("does not trigger when the random sample is outside the frame probability", () => {
    const shake = advanceCameraShake({
      intensity: 0,
      deltaSeconds: 0.05,
      speed: 8,
      isFlying: false,
      triggerRandom: 0.45,
      offsetRandom: 0,
    });

    expect(shake).toEqual({ intensity: 0, offset: 0 });
  });

  it("damps an existing impulse even when the player is no longer sprinting", () => {
    const shake = advanceCameraShake({
      intensity: 0.06,
      deltaSeconds: 0.016,
      speed: 7,
      isFlying: false,
      triggerRandom: 0,
      offsetRandom: 1,
    });

    expect(shake.intensity).toBeCloseTo(0.051);
    expect(shake.offset).toBeCloseTo(0.051);
  });

  it("never starts a new impulse for flying animals but still damps an existing one", () => {
    const shake = advanceCameraShake({
      intensity: 0.06,
      deltaSeconds: 0.016,
      speed: 20,
      isFlying: true,
      triggerRandom: 0,
      offsetRandom: 0,
    });

    expect(shake.intensity).toBeCloseTo(0.051);
    expect(shake.offset).toBeCloseTo(-0.051);
  });
});
