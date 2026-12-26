import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
export const rabbitShape = { coat: "#8d7a64", belly: "#d9cdb8", height: 0.3, length: 0.18, bodyRadius: 0.14, legRadius: 0.045, neckY: 0.11, neckZ: 0.09, headRadius: 0.095, muzzleZ: 0.05, earHeight: 0.3, earWidth: 0.04, tailLength: 0.07, tailRadius: 0.07 , locomotion: "bound", gaitMultiplier: 2.5, hopHeight: 0.35, rearLegScale: 1.7 } satisfies QuadrupedShape;

export function createRabbitModel() {
  return createSharedAnimalModel("rabbit", {
    quadrupedShape: rabbitShape,
  });
}
