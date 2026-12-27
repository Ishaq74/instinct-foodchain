import { describe, expect, it } from "vitest";
import { getPilotSpeciesOptions } from "@/client/biomes/get-pilot-species-options";

describe("getPilotSpeciesOptions", () => {
  it.each([
    ["savanna", "prey", ["gazelle", "zebra"], ["lioness", "cheetah"]],
    ["savanna", "predator", ["lioness", "cheetah"], ["gazelle", "zebra"]],
    ["prairie", "prey", ["rabbit"], ["falcon", "fox"]],
    ["prairie", "predator", ["falcon", "fox"], ["rabbit"]],
    ["forest", "prey", ["deer", "hare"], ["wolf", "lynx"]],
    ["forest", "predator", ["wolf", "lynx"], ["deer", "hare"]],
    ["desert", "prey", ["jerboa"], ["fennec", "golden-eagle"]],
    ["desert", "predator", ["fennec", "golden-eagle"], ["jerboa"]],
  ] as const)(
    "%s with player role %s returns compatible species in catalog order",
    (biome, role, playerSpecies, aiSpecies) => {
      expect(getPilotSpeciesOptions(biome, role)).toEqual({
        playerSpecies,
        aiSpecies,
      });
    },
  );
});
