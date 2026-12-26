import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";

export function createPrairieRocks(presentation: PrairiePresentation, random: () => number): THREE.InstancedMesh {
  const config = presentation.rocks;
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1), new THREE.MeshLambertMaterial({ color: config.color }), config.count);
  rocks.name = "prairie-rock-instances";
  rocks.frustumCulled = false;
  rocks.receiveShadow = true;
  const transform = new THREE.Object3D();
  for (let index = 0; index < config.count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = config.innerRadius + Math.sqrt(random()) * config.spreadRadius;
    const scale = 0.04 + random() * 0.18;
    transform.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    transform.rotation.set(random() * 0.4, random() * Math.PI, random() * 0.4);
    transform.scale.set(scale, scale * 0.6, scale);
    transform.updateMatrix();
    rocks.setMatrixAt(index, transform.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  return rocks;
}
