import * as THREE from "three";
import type { ForestPresentation } from "@/client/biomes/forest/forest-presentation";

export function createForestGround(
  presentation: ForestPresentation,
): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(presentation.ground.size, presentation.ground.size),
    new THREE.MeshStandardMaterial({
      color: presentation.ground.color,
      roughness: 1,
    }),
  );
  ground.name = "forest-ground";
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}
