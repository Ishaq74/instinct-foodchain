import * as THREE from "three";
import type { ForestPresentation } from "@/client/biomes/forest/forest-presentation";
import { createForestTrees } from "@/client/biomes/forest/create-forest-trees";
import { createForestUnderstory } from "@/client/biomes/forest/create-forest-understory";
import { createForestFloorDetails } from "@/client/biomes/forest/create-forest-floor-details";

/** Composes forest tree, understory and floor-detail layers in prototype order. */
export function createForestVegetation(scene: THREE.Scene, presentation: ForestPresentation, random: () => number, windTime: { readonly value: number }): void {
  createForestTrees(scene, presentation, random, windTime);
  createForestUnderstory(scene, presentation, random, windTime);
  createForestFloorDetails(scene, presentation, random);
}
