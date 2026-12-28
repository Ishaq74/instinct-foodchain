import { animalCatalog } from "@/core/data/animals";
import type { AnimalSpeciesId } from "@/core/types/animal";

/**
 * Visual presentation values that affect the player's point of view.
 * These are deliberately kept out of Core gameplay definitions.
 */
export interface AnimalPresentation {
  readonly eyeHeight: number;
}

/**
 * Eye heights retained from the historical prototype where available.
 * Species added during migration use values scaled to their Client models.
 */
export const animalPresentation = {
  lioness: { eyeHeight: 1.35 },
  cheetah: { eyeHeight: 1.2 },
  gazelle: { eyeHeight: 1.65 },
  zebra: { eyeHeight: 1.65 },
  falcon: { eyeHeight: 0.3 },
  fox: { eyeHeight: 0.8 },
  rabbit: { eyeHeight: 0.55 },
  wolf: { eyeHeight: 0.95 },
  lynx: { eyeHeight: 0.9 },
  deer: { eyeHeight: 1.65 },
  hare: { eyeHeight: 0.55 },
  fennec: { eyeHeight: 0.72 },
  "golden-eagle": { eyeHeight: 0.3 },
  jerboa: { eyeHeight: 0.48 },
} as const satisfies Record<AnimalSpeciesId, AnimalPresentation>;

/**
 * The historical prototype rated stealth as 2.6 / eye height.
 * Keep the same rounding and 1–5 bounds as the other menu ratings.
 */
export function getAnimalStealthRating(speciesId: AnimalSpeciesId): number {
  return Math.min(
    5,
    Math.max(1, Math.round(2.6 / animalPresentation[speciesId].eyeHeight)),
  );
}

/** Returns the four bounded ratings displayed on an animal selection card. */
export function getAnimalStatRatings(speciesId: AnimalSpeciesId): {
  speed: number;
  stamina: number;
  perception: number;
  stealth: number;
} {
  const animal = animalCatalog[speciesId];
  const rating = (value: number): number =>
    Math.min(5, Math.max(1, Math.round(value)));

  return {
    speed: rating(animal.sprintSpeed / 4.2),
    stamina: rating(40 / animal.staminaDrain),
    perception: rating(animal.visionRange / 18),
    stealth: getAnimalStealthRating(speciesId),
  };
}
