import * as THREE from "three";
import type { ForestPresentation } from "@/client/biomes/forest/forest-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";
import { createBiomeInstances } from "@/client/biomes/create-biome-instances";

interface TreePlacement { readonly x: number; readonly z: number; readonly height: number; readonly radius: number; }

export function createForestTrees(scene: THREE.Scene, presentation: ForestPresentation, random: () => number, windTime: { readonly value: number }): void {
  const config = presentation.trees;
  const placements: TreePlacement[] = [];
  for (let index = 0; index < config.count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 20 + random() * 105;
    placements.push({ x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, height: config.minimumHeight + random() * config.heightVariation, radius: config.canopyRadius * (0.8 + random() * 0.55) });
  }
  createBiomeInstances(scene, "forest-tree-trunks", new THREE.CylinderGeometry(0.36, 0.55, 1, 7), new THREE.MeshStandardMaterial({ color: config.trunkColor, roughness: 1 }), placements.length, (index, transform) => {
    const tree = placements[index];
    transform.position.set(tree.x, tree.height / 2, tree.z);
    transform.scale.set(1, tree.height, 1);
    transform.rotation.set(0, 0, 0);
  });

  const geometry = new THREE.IcosahedronGeometry(1, 1);
  config.canopyColors.forEach((color, colorIndex) => {
    const selected = placements.filter((_, index) => index % config.canopyColors.length === colorIndex);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 1 });
    applyBiomeWind(material, windTime, presentation.wind.amplitude * 0.7);
    createBiomeInstances(scene, `forest-tree-canopy-${colorIndex}`, geometry, material, selected.length, (index, transform) => {
      const tree = selected[index];
      transform.position.set(tree.x, tree.height + tree.radius * 0.45, tree.z);
      transform.scale.set(tree.radius, tree.radius * 1.15, tree.radius);
      transform.rotation.set(0, (index % 5) * 0.3, 0);
    });
  });
}
