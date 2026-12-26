import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createCheetahHeadDetails } from "./create-head-details";
export const cheetahShape = { coat: "#d9a441", belly: "#f0e2c0", height: 0.9, length: 0.68, bodyRadius: 0.21, legRadius: 0.075, neckY: 0.24, neckZ: 0.22, headRadius: 0.14, muzzleZ: 0.1, earHeight: 0.1, earWidth: 0.07, tailLength: 0.95, tailRadius: 0.045, pattern: "spot" , bodyAccent: "spot" } satisfies QuadrupedShape;

export function createCheetahModel() {
  return createSharedAnimalModel("cheetah", {
    quadrupedShape: cheetahShape,
    buildHeadDetails: createCheetahHeadDetails,
  });
}
