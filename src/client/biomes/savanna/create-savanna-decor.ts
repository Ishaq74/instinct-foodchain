import * as THREE from "three";
import { savannaPresentation, type SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";
import { createSavannaTrees } from "@/client/biomes/savanna/create-savanna-trees";
import { createSavannaRocks } from "@/client/biomes/savanna/create-savanna-rocks";
import { createSavannaGrass } from "@/client/biomes/savanna/create-savanna-grass";
import { createSavannaDistantRocks } from "@/client/biomes/savanna/create-savanna-distant-rocks";

export type RandomSource = () => number;

/** Composes savanna-specific decoration layers in stable random-consumption order. */
export function createSavannaDecor(
  presentation: SavannaPresentation = savannaPresentation,
  random: RandomSource = createBiomeVisualRandom(0x5a7a11a),
  windTime: { value: number } = { value: 0 },
  concealmentZones: readonly ConcealmentZone[] = savannaPilotScenario.concealmentZones,
): THREE.Group {
  const group = new THREE.Group();
  group.name = "savanna-decor";
  group.add(createSavannaRocks(presentation, random));
  group.add(createSavannaGrass(presentation, random, windTime, concealmentZones));
  group.add(createSavannaTrees(presentation, random));
  group.add(createSavannaDistantRocks(presentation, random));
  return group;
}
