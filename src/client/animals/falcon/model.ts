import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";

export const falconPresentation = { coat:"#4b525e", belly:"#e4dccb", scale:1 } as const;

export function createFalconModel() {
  return createSharedAnimalModel("falcon", {
    birdPresentation: falconPresentation,
  });
}
