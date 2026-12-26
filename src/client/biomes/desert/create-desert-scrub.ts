import * as THREE from "three";
import type { DesertPresentation } from "@/client/biomes/desert/desert-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";
import { createBiomeInstances } from "@/client/biomes/create-biome-instances";

export function createDesertScrub(scene: THREE.Scene, presentation: DesertPresentation, random: () => number, windTime: { readonly value: number }): void {
  const config = presentation.scrub;
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  config.colors.forEach((color, colorIndex) => {
    const baseCount = Math.floor(config.count / config.colors.length);
    const count = baseCount + (colorIndex < config.count % config.colors.length ? 1 : 0);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 1 });
    applyBiomeWind(material, windTime, presentation.wind.amplitude);
    createBiomeInstances(scene, `desert-scrub-${colorIndex}`, geometry, material, count, (_, transform) => {
      const angle = random() * Math.PI * 2;
      const radius = 9 + random() * 88;
      const size = 0.35 + random() * 0.85;
      transform.position.set(Math.cos(angle) * radius, size * 0.45, Math.sin(angle) * radius);
      transform.scale.set(size * 1.3, size * 0.7, size);
      transform.rotation.set(0, random() * Math.PI, 0);
    });
  });
}
