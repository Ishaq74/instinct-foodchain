import { describe, expect, it } from "vitest";
import { animalCatalog } from "@/core/data/animals";
import {
  animalPresentation,
  getAnimalStatRatings,
  getAnimalStealthRating,
} from "@/client/animals/animal-presentation";
import type { AnimalSpeciesId } from "@/core/types/animal";

const speciesIds: readonly AnimalSpeciesId[] = [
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

describe("animalPresentation", () => {
  it("defines a positive eye height for every species in the Core catalog", () => {
    expect(Object.keys(animalPresentation).sort()).toEqual([...speciesIds].sort());

    for (const speciesId of speciesIds) {
      expect(animalPresentation[speciesId].eyeHeight).toBeGreaterThan(0);
    }
  });

  it("preserves historical eye heights for species from the prototype", () => {
    expect(animalPresentation.lioness.eyeHeight).toBe(1.35);
    expect(animalPresentation.cheetah.eyeHeight).toBe(1.2);
    expect(animalPresentation.gazelle.eyeHeight).toBe(1.65);
    expect(animalPresentation.zebra.eyeHeight).toBe(1.65);
    expect(animalPresentation.falcon.eyeHeight).toBe(0.3);
    expect(animalPresentation.fox.eyeHeight).toBe(0.8);
    expect(animalPresentation.rabbit.eyeHeight).toBe(0.55);
  });

  it("reproduces the historical stealth formula with a rating bounded from one to five", () => {
    for (const speciesId of speciesIds) {
      const expected = Math.min(
        5,
        Math.max(1, Math.round(2.6 / animalPresentation[speciesId].eyeHeight)),
      );
      expect(getAnimalStealthRating(speciesId)).toBe(expected);
    }

    expect(getAnimalStealthRating("fox")).toBe(3);
    expect(getAnimalStealthRating("falcon")).toBe(5);
  });

  it("calculates the four animal card ratings from the existing presentation formulas", () => {
    for (const speciesId of speciesIds) {
      const animal = animalCatalog[speciesId];
      expect(getAnimalStatRatings(speciesId)).toEqual({
        speed: Math.min(5, Math.max(1, Math.round(animal.sprintSpeed / 4.2))),
        stamina: Math.min(5, Math.max(1, Math.round(40 / animal.staminaDrain))),
        perception: Math.min(5, Math.max(1, Math.round(animal.visionRange / 18))),
        stealth: getAnimalStealthRating(speciesId),
      });
    }
  });
});
