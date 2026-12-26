import type { AnimalSpeciesId } from "@/core/types/animal";
import { createSharedAnimalModel } from "./shared/create-animal-model";
export type { AnimalModel } from "./shared/animal-model";
export function createAnimalModel(speciesId: AnimalSpeciesId) {
  return createSharedAnimalModel(speciesId);
}
