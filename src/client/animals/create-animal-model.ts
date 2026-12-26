import type { AnimalSpeciesId } from "@/core/types/animal";
import { createSharedAnimalModel, type BirdAnimalPresentation } from "./shared/create-animal-model";
import type { AnimalHeadDetailsBuilder } from "./shared/animal-head-details-context";
import type { QuadrupedShape } from "./shared/animal-shape";
import { createLionessHeadDetails } from "./lioness/create-head-details";
import { createCheetahHeadDetails } from "./cheetah/create-head-details";
import { createGazelleHeadDetails } from "./gazelle/create-head-details";
import { createDeerHeadDetails } from "./deer/create-head-details";
import { createFoxHeadDetails } from "./fox/create-head-details";
import { createWolfHeadDetails } from "./wolf/create-head-details";
import { createLynxHeadDetails } from "./lynx/create-head-details";
import { createFennecHeadDetails } from "./fennec/create-head-details";
import { lionessShape } from "./lioness/model";
import { cheetahShape } from "./cheetah/model";
import { gazelleShape } from "./gazelle/model";
import { zebraShape } from "./zebra/model";
import { deerShape } from "./deer/model";
import { foxShape } from "./fox/model";
import { wolfShape } from "./wolf/model";
import { lynxShape } from "./lynx/model";
import { fennecShape } from "./fennec/model";
import { rabbitShape } from "./rabbit/model";
import { hareShape } from "./hare/model";
import { jerboaShape } from "./jerboa/model";
import { falconPresentation } from "./falcon/model";
import { goldenEaglePresentation } from "./golden-eagle/model";

export type { AnimalModel } from "./shared/animal-model";

type QuadrupedSpeciesId = Exclude<AnimalSpeciesId, "falcon" | "golden-eagle">;

const quadrupedShapes: Readonly<Record<QuadrupedSpeciesId, QuadrupedShape>> = {
  lioness: lionessShape,
  cheetah: cheetahShape,
  gazelle: gazelleShape,
  zebra: zebraShape,
  deer: deerShape,
  fox: foxShape,
  wolf: wolfShape,
  lynx: lynxShape,
  fennec: fennecShape,
  rabbit: rabbitShape,
  hare: hareShape,
  jerboa: jerboaShape,
};

const birdPresentations: Readonly<Record<"falcon" | "golden-eagle", BirdAnimalPresentation>> = {
  falcon: falconPresentation,
  "golden-eagle": goldenEaglePresentation,
};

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
  const birdPresentation = birdPresentations[speciesId];
  const quadrupedShape = birdPresentation
    ? undefined
    : quadrupedShapes[speciesId as QuadrupedSpeciesId];

  return createSharedAnimalModel(speciesId, {
    birdPresentation,
    quadrupedShape,
    buildHeadDetails: speciesHeadDetails[speciesId],
  });
}
