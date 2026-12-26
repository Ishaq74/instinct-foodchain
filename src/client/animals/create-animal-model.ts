import type { AnimalSpeciesId } from "@/core/types/animal";
import { createLionessModel } from "./lioness/model";
import { createCheetahModel } from "./cheetah/model";
import { createGazelleModel } from "./gazelle/model";
import { createZebraModel } from "./zebra/model";
import { createFalconModel } from "./falcon/model";
import { createFoxModel } from "./fox/model";
import { createRabbitModel } from "./rabbit/model";
import { createWolfModel } from "./wolf/model";
import { createLynxModel } from "./lynx/model";
import { createDeerModel } from "./deer/model";
import { createHareModel } from "./hare/model";
import { createFennecModel } from "./fennec/model";
import { createGoldenEagleModel } from "./golden-eagle/model";
import { createJerboaModel } from "./jerboa/model";

export type { AnimalModel } from "./shared/animal-model";

/** Stable public entry point; species construction stays in each species module. */
export function createAnimalModel(speciesId: AnimalSpeciesId) {
  switch (speciesId) {
    case "lioness": return createLionessModel();
    case "cheetah": return createCheetahModel();
    case "gazelle": return createGazelleModel();
    case "zebra": return createZebraModel();
    case "falcon": return createFalconModel();
    case "fox": return createFoxModel();
    case "rabbit": return createRabbitModel();
    case "wolf": return createWolfModel();
    case "lynx": return createLynxModel();
    case "deer": return createDeerModel();
    case "hare": return createHareModel();
    case "fennec": return createFennecModel();
    case "golden-eagle": return createGoldenEagleModel();
    case "jerboa": return createJerboaModel();
    default: throw new Error(`No 3D model is defined for "${speciesId}".`);
  }
}
