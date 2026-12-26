import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";
import { addAnimalWhiskers } from "../shared/create-shared-head-details";

export const createLionessHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  addAnimalWhiskers(head, context);
};
