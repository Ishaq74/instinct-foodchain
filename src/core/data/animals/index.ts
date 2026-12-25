import type {
  AnimalDefinition,
  AnimalSpeciesId,
} from "@/core/types/animal";

import { desertAnimals } from "./desert";
import { forestAnimals } from "./forest";
import { prairieAnimals } from "./prairie";
import { savannaAnimals } from "./savanna";

export const animalCatalog = {
  ...savannaAnimals,
  ...prairieAnimals,
  ...forestAnimals,
  ...desertAnimals,
} as const satisfies Record<AnimalSpeciesId, AnimalDefinition>;
