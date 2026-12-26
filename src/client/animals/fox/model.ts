import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createFoxHeadDetails } from "./create-head-details";
export const foxShape = { coat: "#c75a1e", belly: "#f1e6d2", height: 0.55, length: 0.4, bodyRadius: 0.14, legRadius: 0.042, neckY: 0.16, neckZ: 0.17, headRadius: 0.12, muzzleZ: 0.16, earHeight: 0.17, earWidth: 0.08, tailLength: 0.62, tailRadius: 0.12, pattern: "tip" , tailTipColor: "#f4eee0", tailMidRadiusScale: 1, tailTipRadiusScale: 0.4, tailTipOffsetScale: 1.2, tailTipDepthScale: 0.4 } satisfies QuadrupedShape;

export function createFoxModel() {
  return createSharedAnimalModel("fox", {
    quadrupedShape: foxShape,
    buildHeadDetails: createFoxHeadDetails,
  });
}
