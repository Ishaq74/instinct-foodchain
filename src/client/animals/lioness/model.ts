import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createLionessHeadDetails } from "./create-head-details";
export const lionessShape = { coat: "#c5934e", belly: "#e8d3a8", height: 0.95, length: 0.72, bodyRadius: 0.29, legRadius: 0.11, neckY: 0.22, neckZ: 0.24, headRadius: 0.19, muzzleZ: 0.17, earHeight: 0.13, earWidth: 0.08, tailLength: 0.9, tailRadius: 0.04 , tailTipColor: "#1d150e", tailTipRadiusScale: 1.7, tailTipOffsetScale: 1.35, tailTipDepthScale: 0.35, tailUpperRadiusScale: 0.5, tailRotationOffset: -0.95 } satisfies QuadrupedShape;

export function createLionessModel() {
  return createSharedAnimalModel("lioness", {
    quadrupedShape: lionessShape,
    buildHeadDetails: createLionessHeadDetails,
  });
}
