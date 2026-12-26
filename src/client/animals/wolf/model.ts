import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createWolfHeadDetails } from "./create-head-details";
export const wolfShape = { coat: "#77767a", belly: "#cbc5b8", height: 0.85, length: 0.58, bodyRadius: 0.22, legRadius: 0.07, neckY: 0.25, neckZ: 0.24, headRadius: 0.16, muzzleZ: 0.22, earHeight: 0.15, earWidth: 0.08, tailLength: 0.6, tailRadius: 0.1 , tailTipColor: "#1d150e", tailTipRadiusScale: 0.4, tailTipMeshRadiusScale: 0.7, tailTipOffsetScale: 1.35, tailTipDepthScale: 0.35, tailMidRadiusScale: 1 } satisfies QuadrupedShape;

export function createWolfModel() {
  return createSharedAnimalModel("wolf", {
    quadrupedShape: wolfShape,
    buildHeadDetails: createWolfHeadDetails,
  });
}
