import { describe, expect, it } from "vitest";
import { animalCatalog } from "@/core/data/animals";
import type { AnimalSpeciesId, BiomeId } from "@/core/types/animal";

const expectedSpecies: AnimalSpeciesId[] = [
  "lioness",
  "cheetah",
  "gazelle",
  "zebra",
  "falcon",
  "fox",
  "rabbit",
  "wolf",
  "lynx",
  "deer",
  "hare",
  "fennec",
  "golden-eagle",
  "jerboa",
];

describe("animalCatalog", () => {
  it("contains exactly the 14 species documented by the prototype audit", () => {
    expect(Object.keys(animalCatalog).sort()).toEqual(
      [...expectedSpecies].sort(),
    );
    expect(Object.keys(animalCatalog)).toHaveLength(14);
  });

  it("keeps each species id consistent with its catalog key", () => {
    for (const [id, animal] of Object.entries(animalCatalog)) {
      expect(animal.id).toBe(id);
    }
  });

  it("assigns every species to its documented biome", () => {
    const expectedBiomes: Record<AnimalSpeciesId, BiomeId> = {
      lioness: "savanna",
      cheetah: "savanna",
      gazelle: "savanna",
      zebra: "savanna",
      falcon: "prairie",
      fox: "prairie",
      rabbit: "prairie",
      wolf: "forest",
      lynx: "forest",
      deer: "forest",
      hare: "forest",
      fennec: "desert",
      "golden-eagle": "desert",
      jerboa: "desert",
    };

    for (const id of expectedSpecies) {
      expect(animalCatalog[id].biome).toBe(expectedBiomes[id]);
    }
  });

  it("marks only the falcon and golden eagle as flying species", () => {
    const flyingSpecies = Object.values(animalCatalog)
      .filter((animal) => animal.canFly)
      .map((animal) => animal.id)
      .sort();

    expect(flyingSpecies).toEqual(["falcon", "golden-eagle"]);
  });

  it("preserves the audited gameplay statistics for every species", () => {
    const expectedStats: Record<
      AnimalSpeciesId,
      {
        role: "predator" | "prey";
        normalSpeed: number;
        sprintSpeed: number;
        staminaDrain: number;
        visionRange: number;
      }
    > = {
      lioness: {
        role: "predator",
        normalSpeed: 4,
        sprintSpeed: 17,
        staminaDrain: 22,
        visionRange: 45,
      },
      cheetah: {
        role: "predator",
        normalSpeed: 4,
        sprintSpeed: 21,
        staminaDrain: 34,
        visionRange: 45,
      },
      gazelle: {
        role: "prey",
        normalSpeed: 5,
        sprintSpeed: 15,
        staminaDrain: 8,
        visionRange: 40,
      },
      zebra: {
        role: "prey",
        normalSpeed: 5,
        sprintSpeed: 14,
        staminaDrain: 6,
        visionRange: 46,
      },
      falcon: {
        role: "predator",
        normalSpeed: 12,
        sprintSpeed: 19,
        staminaDrain: 12,
        visionRange: 90,
      },
      fox: {
        role: "predator",
        normalSpeed: 5,
        sprintSpeed: 15,
        staminaDrain: 14,
        visionRange: 42,
      },
      rabbit: {
        role: "prey",
        normalSpeed: 4,
        sprintSpeed: 13,
        staminaDrain: 14,
        visionRange: 35,
      },
      wolf: {
        role: "predator",
        normalSpeed: 5,
        sprintSpeed: 15,
        staminaDrain: 9,
        visionRange: 48,
      },
      lynx: {
        role: "predator",
        normalSpeed: 4,
        sprintSpeed: 18,
        staminaDrain: 24,
        visionRange: 50,
      },
      deer: {
        role: "prey",
        normalSpeed: 5,
        sprintSpeed: 14,
        staminaDrain: 8,
        visionRange: 42,
      },
      hare: {
        role: "prey",
        normalSpeed: 5,
        sprintSpeed: 16,
        staminaDrain: 13,
        visionRange: 38,
      },
      fennec: {
        role: "predator",
        normalSpeed: 5,
        sprintSpeed: 14,
        staminaDrain: 11,
        visionRange: 55,
      },
      "golden-eagle": {
        role: "predator",
        normalSpeed: 12,
        sprintSpeed: 20,
        staminaDrain: 14,
        visionRange: 95,
      },
      jerboa: {
        role: "prey",
        normalSpeed: 5,
        sprintSpeed: 15,
        staminaDrain: 12,
        visionRange: 36,
      },
    };

    for (const id of expectedSpecies) {
      expect(animalCatalog[id]).toMatchObject(expectedStats[id]);
    }
  });
});
