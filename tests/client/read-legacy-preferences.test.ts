import { describe, expect, it, vi } from "vitest";
import { readLegacyPreferences } from "@/client/read-legacy-preferences";

describe("legacy preferences", () => {
  it("parses the prototype preference object", () => {
    expect(readLegacyPreferences(() => JSON.stringify({
      lang: "en",
      vol: 0.6,
      bind: { KeyW: "KeyI" },
    }))).toEqual({
      lang: "en",
      vol: 0.6,
      bind: { KeyW: "KeyI" },
    });
  });

  it("returns an empty object when no legacy value exists", () => {
    expect(readLegacyPreferences(() => null)).toEqual({});
  });

  it("ignores malformed JSON and non-object JSON values", () => {
    expect(readLegacyPreferences(() => "{")).toEqual({});
    expect(readLegacyPreferences(() => "null")).toEqual({});
    expect(readLegacyPreferences(() => '"legacy string"')).toEqual({});
  });

  it("handles storage access failures without escaping the reader", () => {
    const readValue = vi.fn(() => {
      throw new Error("storage unavailable");
    });

    expect(readLegacyPreferences(readValue)).toEqual({});
    expect(readValue).toHaveBeenCalledOnce();
  });
});
