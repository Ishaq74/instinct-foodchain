import * as THREE from "three";
import type { ForestPresentation } from "@/client/biomes/forest/forest-presentation";
import { createBiomeInstances } from "@/client/biomes/create-biome-instances";

export function createForestFloorDetails(scene: THREE.Scene, presentation: ForestPresentation, random: () => number): void {
  const rocks = presentation.rocks;
  createBiomeInstances(scene, "forest-rock-instances", new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: rocks.color, roughness: 1 }), rocks.count, (_, transform) => {
    const angle = random() * Math.PI * 2;
    const radius = 14 + random() * 95;
    const size = 0.25 + random() * 1.1;
    transform.position.set(Math.cos(angle) * radius, size * 0.35, Math.sin(angle) * radius);
    transform.scale.set(size * 1.4, size * 0.7, size);
    transform.rotation.set(random() * 0.3, random() * Math.PI, random() * 0.2);
  });
  const logs = presentation.logs;
  createBiomeInstances(scene, "forest-fallen-logs", new THREE.CylinderGeometry(0.28, 0.32, 1, 8), new THREE.MeshStandardMaterial({ color: logs.color, roughness: 1 }), logs.count, (_, transform) => {
    const angle = random() * Math.PI * 2;
    const radius = 18 + random() * 88;
    const length = 2.5 + random() * 4;
    transform.position.set(Math.cos(angle) * radius, 0.3, Math.sin(angle) * radius);
    transform.scale.set(1, length, 1);
    transform.rotation.set(Math.PI / 2, 0, random() * Math.PI);
  });
}
