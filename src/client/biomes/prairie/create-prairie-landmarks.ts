import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";

export function createPrairieLandmarks(presentation: PrairiePresentation, random: () => number): THREE.Group {
  const group = new THREE.Group();
  group.name = "prairie-landmarks";
  const pond = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshStandardMaterial({ color: 0x4b7f99, emissive: 0x10252c, roughness: 0.3, metalness: 0.1 }));
  pond.name = "prairie-pond";
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(22, 0.06, 18);
  group.add(pond);

  const config = presentation.hills;
  const hills = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 8), new THREE.MeshLambertMaterial({ color: config.color }), config.count);
  hills.name = "prairie-distant-hills";
  hills.frustumCulled = false;
  const transform = new THREE.Object3D();
  for (let index = 0; index < config.count; index += 1) {
    const angle = (index / config.count) * Math.PI * 2;
    transform.position.set(Math.cos(angle) * config.ringRadius, -1, Math.sin(angle) * config.ringRadius);
    transform.rotation.y = -angle;
    transform.scale.set(9 + random() * 7, 5 + random() * 6, 22 + random() * 12);
    transform.updateMatrix();
    hills.setMatrixAt(index, transform.matrix);
  }
  hills.instanceMatrix.needsUpdate = true;
  group.add(hills);
  return group;
}
