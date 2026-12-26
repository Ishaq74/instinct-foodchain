import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";

export function createPrairieHedgerows(presentation: PrairiePresentation, random: () => number): THREE.InstancedMesh {
  const config = presentation.hedgerow;
  const hedges = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ color: config.color }), config.count);
  hedges.name = "prairie-hedgerow-instances";
  hedges.frustumCulled = false;
  hedges.castShadow = true;
  const transform = new THREE.Object3D();
  for (let index = 0; index < config.count; index += 1) {
    const row = index % 4;
    const along = random() * 70 - 35;
    const edge = row < 2 ? -config.rowOffset : config.rowOffset;
    transform.position.set(row % 2 === 0 ? edge : along, 0.4 + random() * 0.7, row % 2 === 0 ? along : edge);
    transform.rotation.y = random() * Math.PI * 2;
    transform.scale.setScalar(0.7 + random() * 0.6);
    transform.updateMatrix();
    hedges.setMatrixAt(index, transform.matrix);
  }
  hedges.instanceMatrix.needsUpdate = true;
  return hedges;
}
