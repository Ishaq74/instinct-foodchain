import * as THREE from "three";
import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";

export const createCheetahHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  const { shape, dark, pale, addCylinder } = context;
  for (const side of [-1, 1]) {
    for (let whisker = -1; whisker <= 1; whisker += 1) {
      const line = addCylinder(
        head, `animal-whisker-${side}-${whisker}`, pale,
        0.002, 0.003, shape.headRadius * 1.3,
        side * shape.headRadius * 0.85,
        -shape.headRadius * 0.3 + whisker * shape.headRadius * 0.09,
        shape.headRadius * 0.7 + shape.muzzleZ * 0.8,
      );
      line.rotation.z = side * (1.57 + whisker * 0.2);
      line.rotation.y = side * 0.35;
    }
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
