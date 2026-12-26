import * as THREE from "three";
import type { SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

export function createSavannaTrees(
  presentation: SavannaPresentation,
  random: () => number,
): THREE.Group {
  const config = presentation.decor.trees;
  const group = new THREE.Group();
  group.name = "savanna-trees";

  const trunks = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.4, 1, 0.4),
    new THREE.MeshStandardMaterial({ color: config.trunkColor, roughness: 1 }),
    config.count,
  );
  trunks.name = "savanna-tree-trunks";
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const canopies = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshStandardMaterial({ color: config.canopyColor, roughness: 1 }),
    config.count,
  );
  canopies.name = "savanna-tree-canopies";
  canopies.castShadow = true;
  canopies.receiveShadow = true;

  const transform = new THREE.Object3D();
  for (let index = 0; index < config.count; index += 1) {
    const x = random() * 200 - 100;
    const z = random() * 200 - 100;
    const height = 3 + random() * 3;

    transform.position.set(x, height / 2, z);
    transform.scale.set(1, height, 1);
    transform.rotation.set(0, 0, 0);
    transform.updateMatrix();
    trunks.setMatrixAt(index, transform.matrix);

    transform.position.set(x, height, z);
    transform.scale.set(
      2 + random() * 2,
      config.canopyHeightScale,
      2 + random() * 2,
    );
    transform.rotation.set(0, 0, 0);
    transform.updateMatrix();
    canopies.setMatrixAt(index, transform.matrix);
  }

  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  trunks.frustumCulled = false;
  canopies.frustumCulled = false;
  group.add(trunks, canopies);
  return group;
}
