import { describe, expect, it, vi } from "vitest";
import { readMatchDifficulty } from "@/client/read-match-difficulty";

describe("readMatchDifficulty", () => {
  it.each(["easy", "normal", "hard"] as const)(
    "prefers the stored difficulty %s over the legacy value",
    (stored) => {
      expect(readMatchDifficulty(() => stored, 0.5)).toBe(stored);
    },
  );

  it.each([
    [0.85, "easy"],
    [0.86, "normal"],
    [1.11, "normal"],
    [1.12, "hard"],
  ] as const)(
    "migrates legacy difficulty %s to %s when no valid current value exists",
    (legacyDifficulty, expected) => {
      expect(readMatchDifficulty(() => null, legacyDifficulty)).toBe(expected);
      expect(readMatchDifficulty(() => "invalid", legacyDifficulty)).toBe(expected);
    },
  );

  it("uses normal when reading storage throws, without applying the legacy value", () => {
    const readValue = vi.fn((): string | null => {
      throw new Error("storage unavailable");
    });

    expect(readMatchDifficulty(readValue, 0.5)).toBe("normal");
    expect(readValue).toHaveBeenCalledOnce();
  });
});
