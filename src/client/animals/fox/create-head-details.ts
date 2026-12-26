import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";
import { addAnimalCheekTufts, addAnimalWhiskers } from "../shared/create-shared-head-details";

export const createFoxHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  addAnimalWhiskers(head, context);
  addAnimalCheekTufts(head, context);
};
