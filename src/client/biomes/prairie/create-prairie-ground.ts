import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";

export function createPrairieGround(
  presentation: PrairiePresentation,
  random: () => number,
): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> {
  const groundGeometry = new THREE.PlaneGeometry(
    presentation.ground.size,
    presentation.ground.size,
    presentation.ground.segments,
    presentation.ground.segments,
  );
  const groundPositions = groundGeometry.getAttribute("position");
  const colors = new Float32Array(groundPositions.count * 3);
  const baseColor = new THREE.Color(presentation.ground.color);
  const tint = new THREE.Color();

  for (let index = 0; index < groundPositions.count; index += 1) {
    const x = groundPositions.getX(index);
    const z = groundPositions.getY(index);
    const variation =
      0.85 +
      0.12 * Math.sin(x * 0.13) * Math.cos(z * 0.11) +
      random() * 0.12;
    tint.copy(baseColor).multiplyScalar(variation);
    colors[index * 3] = tint.r;
    colors[index * 3 + 1] = tint.g;
    colors[index * 3 + 2] = tint.b;
  }
  groundGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 1,
  });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.name = "prairie-ground";
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}
