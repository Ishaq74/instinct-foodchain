import * as THREE from "three";
import type { DesertPresentation } from "@/client/biomes/desert/desert-presentation";
import { createBiomeInstances } from "@/client/biomes/create-biome-instances";

export function createDesertRocks(scene: THREE.Scene, presentation: DesertPresentation, random: () => number): void {
  const config = presentation.rocks;
  createBiomeInstances(scene, "desert-rock-instances", new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: config.color, roughness: 1 }), config.count, (_, transform) => {
    const angle = random() * Math.PI * 2;
    const radius = 14 + random() * 105;
    const size = 0.3 + random() * 1.5;
    transform.position.set(Math.cos(angle) * radius, size * 0.35, Math.sin(angle) * radius);
    transform.scale.set(size * 1.4, size * 0.8, size);
    transform.rotation.set(random() * 0.3, random() * Math.PI, random() * 0.2);
  });
}
