import * as THREE from "three";
import type { DesertPresentation } from "@/client/biomes/desert/desert-presentation";
import { createBiomeInstances } from "@/client/biomes/create-biome-instances";

export function createDesertCacti(scene: THREE.Scene, presentation: DesertPresentation, random: () => number): void {
  const config = presentation.cacti;
  createBiomeInstances(scene, "desert-cactus-trunks", new THREE.CylinderGeometry(0.16, 0.23, 1, 7), new THREE.MeshStandardMaterial({ color: config.color, roughness: 1 }), config.count, (_, transform) => {
    const angle = random() * Math.PI * 2;
    const radius = 25 + random() * 100;
    const height = 1.8 + random() * 2.2;
    transform.position.set(Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius);
    transform.scale.set(1, height, 1);
    transform.rotation.set(0, random() * Math.PI, 0);
  });
}
