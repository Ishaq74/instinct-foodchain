import { describe, expect, it } from "vitest";
import { canDetect } from "@/core/perception/can-detect";

const observer = { x: 0, z: 0, visionRange: 40 };
const target = { x: -20, z: 0, speed: 0, canFly: false };

describe("canDetect", () => {
  it("detects a target inside the observer's normal vision range", () => {
    expect(canDetect(observer, target, Math.PI, [])).toBe(true);
  });

  it("reduces vision to 25 percent when the target is hidden", () => {
    const hiddenTarget = { ...target, x: -20, z: 0 };
    const zones = [{ x: -20, z: 0, radius: 5 }];

    expect(canDetect(observer, hiddenTarget, Math.PI, zones)).toBe(false);
  });

  it("detects a fast-moving target within 30 units even outside vision range", () => {
    const shortSightedObserver = { ...observer, visionRange: 5 };
    const fastTarget = { ...target, speed: 7.01 };

    expect(canDetect(shortSightedObserver, fastTarget, Math.PI, [])).toBe(true);
  });

  it("does not use the movement channel at exactly 7 units per second", () => {
    const shortSightedObserver = { ...observer, visionRange: 5 };
    const targetAtThreshold = { ...target, speed: 7 };

    expect(canDetect(shortSightedObserver, targetAtThreshold, Math.PI, [])).toBe(false);
  });

  it("uses a strict 30-unit boundary for movement detection", () => {
    const shortSightedObserver = { ...observer, visionRange: 0 };
    const fastTargetAtBoundary = { ...target, x: 30, speed: 8 };

    expect(canDetect(shortSightedObserver, fastTargetAtBoundary, 0, [])).toBe(false);
  });

  it("detects a target in the favorable wind direction", () => {
    expect(canDetect({ ...observer, visionRange: 0 }, target, 0, [])).toBe(true);
  });

  it("does not detect a target against the wind direction", () => {
    const downwindTarget = { ...target, x: 20 };

    expect(canDetect({ ...observer, visionRange: 0 }, downwindTarget, 0, [])).toBe(false);
  });

  it("uses a strict 0.8 direction threshold for wind detection", () => {
    const thresholdTarget = { ...target, x: -8, z: -6 };

    expect(canDetect({ ...observer, visionRange: 0 }, thresholdTarget, 0, [])).toBe(false);
  });

  it("uses a strict 45-unit boundary for wind detection", () => {
    const targetAtBoundary = { ...target, x: -45 };

    expect(canDetect({ ...observer, visionRange: 0 }, targetAtBoundary, 0, [])).toBe(false);
  });

  it("detects a target at zero distance through vision", () => {
    const samePosition = { ...target, x: 0, z: 0 };

    expect(canDetect(observer, samePosition, 0, [])).toBe(true);
  });

  it("does not detect a stationary target at zero distance when vision is disabled", () => {
    const samePosition = { ...target, x: 0, z: 0 };

    expect(canDetect({ ...observer, visionRange: 0 }, samePosition, 0, [])).toBe(false);
  });
});
