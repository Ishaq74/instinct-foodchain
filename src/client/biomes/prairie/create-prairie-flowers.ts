import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";

export function createPrairieFlowers(presentation: PrairiePresentation, random: () => number): THREE.Group {
  const group = new THREE.Group();
  group.name = "prairie-flowers";
  const transform = new THREE.Object3D();
  presentation.flowers.colors.forEach((color, colorIndex) => {
    const config = presentation.flowers;
    const flowers = new THREE.InstancedMesh(new THREE.CircleGeometry(0.11, 6), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), config.countPerColor);
    flowers.name = `prairie-flowers-${colorIndex}`;
    flowers.frustumCulled = false;
    for (let index = 0; index < config.countPerColor; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * config.spreadRadius;
      transform.position.set(Math.cos(angle) * radius, 0.22 + random() * 0.18, Math.sin(angle) * radius);
      transform.rotation.set(-Math.PI / 2, 0, random() * Math.PI);
      transform.scale.setScalar(0.7 + random() * 0.6);
      transform.updateMatrix();
      flowers.setMatrixAt(index, transform.matrix);
    }
    flowers.instanceMatrix.needsUpdate = true;
    group.add(flowers);
  });
  return group;
}
