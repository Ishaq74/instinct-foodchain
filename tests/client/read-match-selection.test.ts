import { describe, expect, it, vi } from "vitest";
import { readMatchSelection } from "@/client/read-match-selection";

const isKnownSpecies = (value: string): boolean =>
  ["lioness", "gazelle", "wolf", "deer"].includes(value);

describe("readMatchSelection", () => {
  it("reads a valid predator selection and known species", () => {
    expect(readMatchSelection(
      () => JSON.stringify({
        playerRole: "predator",
        playerSpecies: "lioness",
        aiSpecies: "gazelle",
      }),
      isKnownSpecies,
    )).toEqual({
      playerRole: "predator",
      playerSpecies: "lioness",
      aiSpecies: "gazelle",
    });
  });

  it("defaults an unknown role to prey and omits unknown species", () => {
    expect(readMatchSelection(
      () => JSON.stringify({
        playerRole: "unknown",
        playerSpecies: "not-an-animal",
        aiSpecies: 42,
      }),
      isKnownSpecies,
    )).toEqual({ playerRole: "prey" });
  });

  it.each([null, "null", '"text"', "42", "[1,2]", "{"]) (
    "returns the default selection for malformed or non-object data: %s",
    (stored) => {
      expect(readMatchSelection(() => stored, isKnownSpecies)).toEqual({ playerRole: "prey" });
    },
  );

  it("handles storage access failures", () => {
    const readValue = vi.fn((): string | null => {
      throw new Error("storage unavailable");
    });

    expect(readMatchSelection(readValue, isKnownSpecies)).toEqual({ playerRole: "prey" });
    expect(readValue).toHaveBeenCalledOnce();
  });
});
