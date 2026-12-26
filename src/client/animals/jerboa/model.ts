import type { QuadrupedShape } from "@/client/animals/shared/animal-shape";
import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";
export const jerboaShape = { coat: "#c9975a", belly: "#f1e3c4", height: 0.28, length: 0.14, bodyRadius: 0.095, legRadius: 0.022, neckY: 0.1, neckZ: 0.08, headRadius: 0.085, muzzleZ: 0.05, earHeight: 0.2, earWidth: 0.05, tailLength: 0.55, tailRadius: 0.018, pattern: "tip" , locomotion: "bound", gaitMultiplier: 2.5, hopHeight: 0.42, rearLegScale: 1.7 } satisfies QuadrupedShape;

export function createJerboaModel() {
  return createSharedAnimalModel("jerboa", {
    quadrupedShape: jerboaShape,
  });
}
