import * as THREE from "three";
import type { DesertPresentation } from "@/client/biomes/desert/desert-presentation";

export function createDesertGround(
  presentation: DesertPresentation,
  random: () => number,
): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> {
  const groundGeometry = new THREE.PlaneGeometry(
    presentation.ground.size,
    presentation.ground.size,
    presentation.ground.segments,
    presentation.ground.segments,
  );
  const positions = groundGeometry.getAttribute("position");
  const colors = new Float32Array(positions.count * 3);
  const baseColor = new THREE.Color(presentation.ground.color);
  const palette = presentation.dunes.colors.map((color) => new THREE.Color(color));
  const color = new THREE.Color();

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const z = positions.getY(index);
    const wave = Math.sin(x * presentation.dunes.frequency) *
      Math.cos(z * presentation.dunes.frequency * 0.8);
    positions.setZ(index, wave * presentation.dunes.amplitude);
    const shade = Math.min(
      palette.length - 1,
      Math.floor((wave + 1) * 0.5 * palette.length),
    );
    color.copy(palette[shade] ?? baseColor);
    const variation = 0.94 + random() * 0.1;
    color.multiplyScalar(variation);
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }
  positions.needsUpdate = true;
  groundGeometry.computeVertexNormals();
  groundGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const ground = new THREE.Mesh(
    groundGeometry,
    new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1 }),
  );
  ground.name = "desert-ground";
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}
