import * as THREE from "three";
import type { DesertPresentation } from "@/client/biomes/desert/desert-presentation";
import { createDesertRocks } from "@/client/biomes/desert/create-desert-rocks";
import { createDesertScrub } from "@/client/biomes/desert/create-desert-scrub";
import { createDesertCacti } from "@/client/biomes/desert/create-desert-cacti";

/** Composes the desert-specific rock, scrub and cactus layers. */
export function createDesertDecor(scene: THREE.Scene, presentation: DesertPresentation, random: () => number, windTime: { readonly value: number }): void {
  createDesertRocks(scene, presentation, random);
  createDesertScrub(scene, presentation, random, windTime);
  createDesertCacti(scene, presentation, random);
}
