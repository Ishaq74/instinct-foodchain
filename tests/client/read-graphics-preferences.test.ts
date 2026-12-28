import { describe, expect, it, vi } from "vitest";
import {
  readAmbiencePreference,
  readRenderQualityPreference,
  readShadowPreference,
} from "@/client/read-graphics-preferences";

describe("readRenderQualityPreference", () => {
  it.each(["auto", "low", "high"] as const)("prefers stored quality %s", (stored) => {
    const readLegacyValue = vi.fn(() => "low");
    expect(readRenderQualityPreference(() => stored, readLegacyValue)).toBe(stored);
    expect(readLegacyValue).not.toHaveBeenCalled();
  });

  it.each([
    ["auto", "auto"],
    ["low", "low"],
    ["high", "high"],
    ["invalid", "auto"],
    [null, "auto"],
  ] as const)("maps legacy quality %s to %s", (legacy, expected) => {
    expect(readRenderQualityPreference(() => null, () => legacy)).toBe(expected);
    expect(readRenderQualityPreference(() => "invalid", () => legacy)).toBe(expected);
  });

  it("uses automatic quality and skips migration when storage throws", () => {
    const readLegacyValue = vi.fn(() => "high");
    expect(readRenderQualityPreference(() => { throw new Error("unavailable"); }, readLegacyValue)).toBe("auto");
    expect(readLegacyValue).not.toHaveBeenCalled();
  });
});

describe("readAmbiencePreference", () => {
  it.each(["day", "dusk", "night"] as const)("prefers stored ambience %s", (stored) => {
    const readLegacyValue = vi.fn(() => "night");
    expect(readAmbiencePreference(() => stored, readLegacyValue)).toBe(stored);
    expect(readLegacyValue).not.toHaveBeenCalled();
  });

  it.each([
    ["dusk", "dusk"],
    ["night", "night"],
    ["day", "day"],
    ["invalid", "day"],
    [null, "day"],
  ] as const)("maps legacy ambience %s to %s", (legacy, expected) => {
    expect(readAmbiencePreference(() => null, () => legacy)).toBe(expected);
    expect(readAmbiencePreference(() => "invalid", () => legacy)).toBe(expected);
  });

  it("uses day and skips legacy migration when storage throws", () => {
    const readLegacyValue = vi.fn(() => "night");
    expect(readAmbiencePreference(() => { throw new Error("unavailable"); }, readLegacyValue)).toBe("day");
    expect(readLegacyValue).not.toHaveBeenCalled();
  });
});

describe("readShadowPreference", () => {
  it.each(["on", "off"] as const)("prefers stored shadow setting %s", (stored) => {
    const readLegacyValue = vi.fn(() => 0);
    expect(readShadowPreference(() => stored, readLegacyValue)).toBe(stored);
    expect(readLegacyValue).not.toHaveBeenCalled();
  });

  it.each([
    [0.49, "off"],
    [0.5, "on"],
    [1, "on"],
  ] as const)("maps legacy shadow value %s to %s", (legacy, expected) => {
    expect(readShadowPreference(() => null, () => legacy)).toBe(expected);
    expect(readShadowPreference(() => "invalid", () => legacy)).toBe(expected);
  });

  it("uses the legacy threshold when storage throws", () => {
    expect(readShadowPreference(() => { throw new Error("unavailable"); }, () => 0.5)).toBe("on");
    expect(readShadowPreference(() => { throw new Error("unavailable"); }, () => 0.49)).toBe("off");
  });
});
