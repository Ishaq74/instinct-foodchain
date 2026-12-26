import * as THREE from "three";
import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";

export const createWolfHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  const { shape, addMesh, getDetailMaterial } = context;
  const fur = getDetailMaterial(new THREE.Color(shape.coat).multiplyScalar(1.12));
  for (const side of [-1, 1]) {
    for (let tuftIndex = 0; tuftIndex < 4; tuftIndex += 1) {
      const tuft = addMesh(
        head,
        `animal-cheek-tuft-${side}-${tuftIndex}`,
        new THREE.ConeGeometry(shape.headRadius * 0.17, shape.headRadius * 0.75, 5),
        fur,
      );
      tuft.position.set(
        side * shape.headRadius * 0.75,
        -shape.headRadius * 0.25 - tuftIndex * shape.headRadius * 0.14,
        -shape.headRadius * 0.1 - tuftIndex * shape.headRadius * 0.1,
      );
      tuft.rotation.z = side * (1.9 + tuftIndex * 0.2);
      tuft.rotation.y = side * 0.5;
    }
  }
};
