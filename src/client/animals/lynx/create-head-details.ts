import * as THREE from "three";
import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";

export const createLynxHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  const { shape, dark, pale, addCylinder, addMesh, addSphere, getDetailMaterial } = context;
  const fur = getDetailMaterial(new THREE.Color(shape.coat).multiplyScalar(1.12));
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
