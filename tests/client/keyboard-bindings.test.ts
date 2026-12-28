import { describe, expect, it } from "vitest";
import {
  createDefaultKeyboardBindings,
  createKeyboardMovementKeys,
  normalizeKeyboardBindings,
  readKeyboardBindingsPreference,
  readLegacyKeyboardBindings,
  rebindKeyboardAction,
  resolveKeyboardCode,
} from "@/client/keyboard-bindings";

describe("keyboard bindings", () => {
  it("uses the historical AZERTY defaults", () => {
    const bindings = createDefaultKeyboardBindings();

    expect(bindings.forward).toEqual({ code: "KeyW", label: "Z" });
    expect(bindings.left).toEqual({ code: "KeyA", label: "Q" });
    expect(bindings.action).toEqual({ code: "Space", label: "Espace" });
  });

  it("resolves physical keys to stable input codes", () => {
    const bindings = createDefaultKeyboardBindings();
    const rebound = rebindKeyboardAction(bindings, "forward", "KeyI", "I");

    expect(resolveKeyboardCode("KeyI", rebound)).toBe("KeyW");
    expect(resolveKeyboardCode("KeyW", rebound)).toBe("");
    expect(createKeyboardMovementKeys().forward).toEqual(["KeyW", "ArrowUp"]);
  });

  it("swaps a conflicting binding instead of making two actions share a key", () => {
    const bindings = createDefaultKeyboardBindings();
    const rebound = rebindKeyboardAction(bindings, "forward", "KeyS", "S");

    expect(rebound.forward).toEqual({ code: "KeyS", label: "S" });
    expect(rebound.backward).toEqual({ code: "KeyW", label: "Z" });
    expect(new Set(Object.values(rebound).map(({ code }) => code)).size).toBe(9);
  });

  it("normalizes incomplete or malformed persisted settings", () => {
    const bindings = normalizeKeyboardBindings({
      forward: { code: "KeyI", label: "I" },
      backward: { code: "", label: "S" },
      left: null,
    });

    expect(bindings.forward).toEqual({ code: "KeyI", label: "I" });
    expect(bindings.backward).toEqual({ code: "KeyS", label: "S" });
    expect(bindings.left).toEqual({ code: "KeyA", label: "Q" });
  });

  it("imports legacy prototype bindings and labels", () => {
    const bindings = readLegacyKeyboardBindings({
      bind: { KeyW: "KeyI", KeyA: "KeyJ" },
      lab: { KeyW: "I", KeyA: "J" },
    });

    expect(bindings.forward).toEqual({ code: "KeyI", label: "I" });
    expect(bindings.left).toEqual({ code: "KeyJ", label: "J" });
    expect(bindings.backward).toEqual({ code: "KeyS", label: "S" });
  });

  it("prefers valid stored bindings over legacy prototype bindings", () => {
    const stored = JSON.stringify({
      forward: { code: "KeyI", label: "I" },
    });
    const legacy = { bind: { KeyW: "KeyJ" }, lab: { KeyW: "J" } };

    expect(readKeyboardBindingsPreference(() => stored, legacy).forward).toEqual({
      code: "KeyI",
      label: "I",
    });
  });

  it("falls back to legacy bindings when storage is empty, invalid, or unavailable", () => {
    const legacy = { bind: { KeyW: "KeyJ" }, lab: { KeyW: "J" } };
    const expected = { code: "KeyJ", label: "J" };

    expect(readKeyboardBindingsPreference(() => null, legacy).forward).toEqual(expected);
    expect(readKeyboardBindingsPreference(() => "{", legacy).forward).toEqual(expected);
    expect(
      readKeyboardBindingsPreference(() => { throw new Error("unavailable"); }, legacy).forward,
    ).toEqual(expected);
  });

  it("keeps the existing default normalization for valid but incomplete stored data", () => {
    const bindings = readKeyboardBindingsPreference(() => "null", {
      bind: { KeyW: "KeyJ" },
      lab: { KeyW: "J" },
    });

    expect(bindings.forward).toEqual({ code: "KeyW", label: "Z" });
  });
});
