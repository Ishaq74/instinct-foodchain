import * as THREE from "three";
import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";

export const createGazelleHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  const { shape, addMesh, createLoftGeometry } = context;
  for (const side of [-1, 1]) {
    const hornGeometry = createLoftGeometry(
      [[0, 0, 0.03], [0.25, 0.05, 0.022], [0.45, 0, 0.012], [0.52, -0.02, 0.002]],
      () => new THREE.Color("#2b2016"),
    );
    const horn = addMesh(head, `animal-horn-${side}`, hornGeometry, context.coat);
    horn.position.set(side * shape.headRadius * 0.3, shape.headRadius * 0.7, 0);
    horn.rotation.x = -1.85;
  }
};
