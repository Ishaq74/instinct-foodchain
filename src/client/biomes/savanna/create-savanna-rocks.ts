import * as THREE from "three";
import type { SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

export function createSavannaRocks(presentation: SavannaPresentation, random: () => number): THREE.InstancedMesh {
  const config = presentation.decor.rocks;
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1), new THREE.MeshLambertMaterial({ color: config.color, side: THREE.DoubleSide }), config.count);
  rocks.name = "savanna-rock-instances";
  rocks.frustumCulled = false;
  rocks.receiveShadow = true;
  const transform = new THREE.Object3D();
  for (let index = 0; index < config.count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = config.innerRadius + Math.sqrt(random()) * config.spreadRadius;
    transform.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    transform.rotation.y = random() * Math.PI * 2;
    const scale = config.minimumScale + random() * (config.maximumScale - config.minimumScale);
    transform.scale.set(scale, scale * config.verticalScale, scale);
    transform.updateMatrix();
    rocks.setMatrixAt(index, transform.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  return rocks;
}
