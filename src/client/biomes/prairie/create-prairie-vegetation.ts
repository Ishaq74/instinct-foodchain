import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import { createPrairieTrees } from "@/client/biomes/prairie/create-prairie-trees";
import { createPrairieGrass } from "@/client/biomes/prairie/create-prairie-grass";
import { createPrairieRocks } from "@/client/biomes/prairie/create-prairie-rocks";
import { createPrairieHedgerows } from "@/client/biomes/prairie/create-prairie-hedgerows";
import { createPrairieFlowers } from "@/client/biomes/prairie/create-prairie-flowers";
import { createPrairieLandmarks } from "@/client/biomes/prairie/create-prairie-landmarks";

/** Composes prairie-specific vegetation and landmarks without owning their details. */
export function createPrairieVegetation(
  scene: THREE.Scene,
  presentation: PrairiePresentation,
  random: () => number,
  windTime: { readonly value: number },
  concealmentZones: readonly ConcealmentZone[],
): void {
  scene.add(createPrairieRocks(presentation, random));
  scene.add(createPrairieGrass(presentation, random, windTime, concealmentZones));
  scene.add(createPrairieTrees(presentation, random));
  scene.add(createPrairieHedgerows(presentation, random));
  scene.add(createPrairieFlowers(presentation, random));
  scene.add(createPrairieLandmarks(presentation, random));
}
