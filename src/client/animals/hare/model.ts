import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
export const hareShape = { coat: "#a99a80", belly: "#eeeae0", height: 0.42, length: 0.25, bodyRadius: 0.15, legRadius: 0.048, neckY: 0.17, neckZ: 0.12, headRadius: 0.105, muzzleZ: 0.08, earHeight: 0.38, earWidth: 0.045, tailLength: 0.1, tailRadius: 0.07 , locomotion: "bound", gaitMultiplier: 2.5, hopHeight: 0.3, rearLegScale: 1.7 } satisfies QuadrupedShape;

export function createHareModel() {
  return createSharedAnimalModel("hare", {
    quadrupedShape: hareShape,
  });
}
