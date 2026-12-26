import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";
import { addAnimalWhiskers } from "../shared/create-shared-head-details";

export const createCheetahHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  const { shape, dark, addCylinder } = context;
  addAnimalWhiskers(head, context);
  for (const side of [-1, 1]) {
    const tearMark = addCylinder(
      head, `animal-cheetah-tear-${side}`, dark,
      0.002, 0.003, shape.headRadius * 0.6,
      side * shape.headRadius * 0.45,
      -shape.headRadius * 0.12,
      shape.headRadius * 0.82,
    );
    tearMark.rotation.z = side * 0.45;
  }
};
