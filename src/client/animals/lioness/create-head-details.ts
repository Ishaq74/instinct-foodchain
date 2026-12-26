import type * as THREE from "three";
import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";

export const createLionessHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  addWhiskers(head, context);
};

function addWhiskers(
  head: THREE.Group,
  context: Parameters<AnimalHeadDetailsBuilder>[1],
): void {
  const { shape, pale, addCylinder } = context;
  for (const side of [-1, 1]) {
    for (let whisker = -1; whisker <= 1; whisker += 1) {
      const line = addCylinder(
        head,
        `animal-whisker-${side}-${whisker}`,
        pale,
        0.002,
        0.003,
        shape.headRadius * 1.3,
        side * shape.headRadius * 0.85,
        -shape.headRadius * 0.3 + whisker * shape.headRadius * 0.09,
        shape.headRadius * 0.7 + shape.muzzleZ * 0.8,
      );
      line.rotation.z = side * (1.57 + whisker * 0.2);
      line.rotation.y = side * 0.35;
    }
  }
}
