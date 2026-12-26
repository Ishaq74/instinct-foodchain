import * as THREE from "three";
import type { SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

export function createSavannaDistantRocks(presentation: SavannaPresentation, random: () => number): THREE.InstancedMesh {
  const config = presentation.decor.distantRocks;
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: config.color, side: THREE.DoubleSide }), config.count);
  rocks.name = "savanna-distant-rock-instances";
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  rocks.frustumCulled = false;
  const transform = new THREE.Object3D();
  for (let index = 0; index < config.count; index += 1) {
    const angle = Math.floor(index / 6) * 2.1;
    transform.position.set(Math.cos(angle) * config.ringRadius + (random() * 2 - 1) * config.ringJitter, config.minimumHeight + random() * (config.maximumHeight - config.minimumHeight), Math.sin(angle) * config.ringRadius + (random() * 2 - 1) * config.ringJitter);
    transform.scale.set(config.minimumScale.x + random() * (config.maximumScale.x - config.minimumScale.x), config.minimumScale.y + random() * (config.maximumScale.y - config.minimumScale.y), config.minimumScale.z + random() * (config.maximumScale.z - config.minimumScale.z));
    transform.updateMatrix();
    rocks.setMatrixAt(index, transform.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  return rocks;
}
