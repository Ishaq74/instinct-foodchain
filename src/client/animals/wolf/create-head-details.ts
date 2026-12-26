import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";
import { addAnimalCheekTufts } from "../shared/create-shared-head-details";

export const createWolfHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  addAnimalCheekTufts(head, context);
};
