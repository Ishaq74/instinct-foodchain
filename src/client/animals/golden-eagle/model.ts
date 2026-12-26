import { createSharedAnimalModel } from "@/client/animals/shared/create-animal-model";

export const goldenEaglePresentation = { coat:"#4a2f18", belly:"#7a5a30", scale:1.4, headAccent:"#c99b45", headAccentStartZ:0.35 } as const;

export function createGoldenEagleModel() {
  return createSharedAnimalModel("golden-eagle", {
    birdPresentation: goldenEaglePresentation,
  });
}
