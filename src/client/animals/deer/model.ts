import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createDeerHeadDetails } from "./create-head-details";
export const deerShape = { coat: "#86552f", belly: "#d8c3a0", height: 1.25, length: 0.66, bodyRadius: 0.27, legRadius: 0.075, neckY: 0.55, neckZ: 0.28, headRadius: 0.14, muzzleZ: 0.26, earHeight: 0.22, earWidth: 0.08, tailLength: 0.22, tailRadius: 0.06, pattern: "rump" , darkSocks: true, rumpPatches: true } satisfies QuadrupedShape;

export function createDeerModel() {
  return createSharedAnimalModel("deer", {
    quadrupedShape: deerShape,
    buildHeadDetails: createDeerHeadDetails,
  });
}
