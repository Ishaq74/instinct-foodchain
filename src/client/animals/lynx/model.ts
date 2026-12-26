import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
import { createLynxHeadDetails } from "./create-head-details";
export const lynxShape = { coat: "#b08660", belly: "#e6d8bd", height: 0.75, length: 0.46, bodyRadius: 0.21, legRadius: 0.085, neckY: 0.2, neckZ: 0.17, headRadius: 0.16, muzzleZ: 0.08, earHeight: 0.18, earWidth: 0.07, tailLength: 0.18, tailRadius: 0.07, pattern: "spot" , bodyAccent: "spot", tailTipColor: "#1d150e", tailTipRadiusScale: 0.4, tailTipMeshRadiusScale: 0.7, tailTipOffsetScale: 1.25, tailTipDepthScale: 0.4 } satisfies QuadrupedShape;

export function createLynxModel() {
  return createSharedAnimalModel("lynx", {
    quadrupedShape: lynxShape,
    buildHeadDetails: createLynxHeadDetails,
  });
}
