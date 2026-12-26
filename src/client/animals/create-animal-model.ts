import type { AnimalSpeciesId } from "@/core/types/animal";
import { createSharedAnimalModel } from "./shared/create-animal-model";
import type { AnimalHeadDetailsBuilder } from "./shared/animal-head-details-context";
import { createLionessHeadDetails } from "./lioness/create-head-details";
import { createCheetahHeadDetails } from "./cheetah/create-head-details";
import { createGazelleHeadDetails } from "./gazelle/create-head-details";
import { createDeerHeadDetails } from "./deer/create-head-details";
import { createFoxHeadDetails } from "./fox/create-head-details";
import { createWolfHeadDetails } from "./wolf/create-head-details";
import { createLynxHeadDetails } from "./lynx/create-head-details";
import { createFennecHeadDetails } from "./fennec/create-head-details";

export type { AnimalModel } from "./shared/animal-model";

const speciesHeadDetails: Partial<Record<AnimalSpeciesId, AnimalHeadDetailsBuilder>> = {
  lioness: createLionessHeadDetails,
  cheetah: createCheetahHeadDetails,
  gazelle: createGazelleHeadDetails,
  deer: createDeerHeadDetails,
  fox: createFoxHeadDetails,
  wolf: createWolfHeadDetails,
  lynx: createLynxHeadDetails,
  fennec: createFennecHeadDetails,
};

export function createAnimalModel(speciesId: AnimalSpeciesId) {
  return createSharedAnimalModel(speciesId, speciesHeadDetails[speciesId]);
}
