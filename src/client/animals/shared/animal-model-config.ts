import type { AnimalHeadDetailsBuilder } from "./animal-head-details-context";
import type { QuadrupedShape } from "./animal-shape";

export interface BirdAnimalPresentation {
  readonly coat: string;
  readonly belly: string;
  readonly scale: number;
  readonly headAccent?: string;
  readonly headAccentStartZ?: number;
}

export interface SharedAnimalModelConfig {
  readonly quadrupedShape?: QuadrupedShape;
  readonly birdPresentation?: BirdAnimalPresentation;
  readonly buildHeadDetails?: AnimalHeadDetailsBuilder;
}
