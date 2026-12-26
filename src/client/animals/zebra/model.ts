import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
export const zebraShape = { coat: "#eeebe2", belly: "#eeebe2", height: 1.1, length: 0.62, bodyRadius: 0.3, legRadius: 0.085, neckY: 0.42, neckZ: 0.32, headRadius: 0.15, muzzleZ: 0.28, earHeight: 0.2, earWidth: 0.07, tailLength: 0.65, tailRadius: 0.045, pattern: "stripe" , darkSocks: true, bodyAccent: "stripe", tailRotationOffset: -0.95 } satisfies QuadrupedShape;

export function createZebraModel() {
  return createSharedAnimalModel("zebra", {
    quadrupedShape: zebraShape,
  });
}
