import * as THREE from "three";
import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";
import { addAnimalCheekTufts, addAnimalWhiskers } from "../shared/create-shared-head-details";

export const createLynxHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  const { shape, dark, addMesh } = context;
  addAnimalWhiskers(head, context);
  addAnimalCheekTufts(head, context);
  for (const side of [-1, 1]) {
    const earTuft = addMesh(
      head,
      `animal-ear-tuft-${side}`,
      new THREE.ConeGeometry(0.045, 0.2, 6),
      dark,
    );
    earTuft.position.set(
      side * shape.headRadius * 0.55,
      shape.headRadius * 0.65 + 0.2,
      -shape.headRadius * 0.15,
    );
    earTuft.rotation.z = -side * 0.2;
  }
};
