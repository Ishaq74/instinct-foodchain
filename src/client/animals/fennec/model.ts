import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createFennecHeadDetails } from "./create-head-details";
export const fennecShape = { coat: "#dfb877", belly: "#f6ecd6", height: 0.4, length: 0.26, bodyRadius: 0.095, legRadius: 0.028, neckY: 0.13, neckZ: 0.12, headRadius: 0.09, muzzleZ: 0.09, earHeight: 0.24, earWidth: 0.09, tailLength: 0.4, tailRadius: 0.065, pattern: "tip" , tailTipColor: "#f4eee0", tailMidRadiusScale: 1, tailTipRadiusScale: 0.4, tailTipOffsetScale: 1.2, tailTipDepthScale: 0.4 } satisfies QuadrupedShape;

export function createFennecModel() {
  return createSharedAnimalModel("fennec", {
    quadrupedShape: fennecShape,
    buildHeadDetails: createFennecHeadDetails,
  });
}
