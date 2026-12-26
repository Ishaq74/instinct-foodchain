import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createGazelleHeadDetails } from "./create-head-details";
export const gazelleShape = { coat: "#b57a42", belly: "#f4ecda", height: 1, length: 0.48, bodyRadius: 0.19, legRadius: 0.05, neckY: 0.46, neckZ: 0.24, headRadius: 0.11, muzzleZ: 0.18, earHeight: 0.2, earWidth: 0.06, tailLength: 0.25, tailRadius: 0.035, pattern: "flank" , darkSocks: true } satisfies QuadrupedShape;

export function createGazelleModel() {
  return createSharedAnimalModel("gazelle", {
    quadrupedShape: gazelleShape,
    buildHeadDetails: createGazelleHeadDetails,
  });
}
