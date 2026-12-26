import * as THREE from "three";
import type { ForestPresentation } from "@/client/biomes/forest/forest-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";
import { createBiomeInstances } from "@/client/biomes/create-biome-instances";

export function createForestUnderstory(scene: THREE.Scene, presentation: ForestPresentation, random: () => number, windTime: { readonly value: number }): void {
  const config = presentation.understory;
  const shrubGeometry = new THREE.IcosahedronGeometry(1, 1);
  config.shrubColors.forEach((color, colorIndex) => {
    const baseCount = Math.floor(config.shrubCount / config.shrubColors.length);
    const count = baseCount + (colorIndex < config.shrubCount % config.shrubColors.length ? 1 : 0);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 1 });
    applyBiomeWind(material, windTime, presentation.wind.amplitude);
    createBiomeInstances(scene, `forest-understory-${colorIndex}`, shrubGeometry, material, count, (_, transform) => {
      const angle = random() * Math.PI * 2;
      const radius = 10 + random() * 92;
      transform.position.set(Math.cos(angle) * radius, 0.45, Math.sin(angle) * radius);
      const size = 0.45 + random() * 0.9;
      transform.scale.set(size * 1.2, size, size);
      transform.rotation.set(0, random() * Math.PI, 0);
    });
  });
  const fernMaterial = new THREE.MeshStandardMaterial({ color: config.fernColor, roughness: 1 });
  applyBiomeWind(fernMaterial, windTime, presentation.wind.amplitude * 1.2);
  createBiomeInstances(scene, "forest-fern-instances", new THREE.ConeGeometry(0.55, 1.5, 5), fernMaterial, config.fernCount, (_, transform) => {
    const angle = random() * Math.PI * 2;
    const radius = 7 + random() * 76;
    transform.position.set(Math.cos(angle) * radius, 0.55, Math.sin(angle) * radius);
    transform.scale.set(0.8 + random() * 0.8, 0.7 + random() * 0.7, 0.8 + random() * 0.8);
    transform.rotation.set(0, random() * Math.PI, 0);
  });
}
