import * as THREE from "three";
import { createBiomeAtmosphere, type BiomeAtmosphereConfig } from "@/client/biomes/create-biome-atmosphere";
import { createDesertEnvironment } from "@/client/biomes/desert/create-desert-environment";
import { desertPresentation } from "@/client/biomes/desert/desert-presentation";
import { desertScenario } from "@/client/biomes/desert/desert-scenario";
import { createForestEnvironment } from "@/client/biomes/forest/create-forest-environment";
import { forestPresentation } from "@/client/biomes/forest/forest-presentation";
import { forestScenario } from "@/client/biomes/forest/forest-scenario";
import type { MatchScenario } from "@/client/biomes/match-scenario";
import { createPrairieEnvironment } from "@/client/biomes/prairie/create-prairie-environment";
import { prairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { prairieScenario } from "@/client/biomes/prairie/prairie-scenario";
import { createSavannaEnvironment } from "@/client/biomes/savanna/create-savanna-environment";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { savannaScenario } from "@/client/biomes/savanna/savanna-scenario";

export interface BiomeScene {
  readonly scene: THREE.Scene;
  readonly scenario: MatchScenario;
  readonly atmosphere: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  readonly atmosphereConfig: BiomeAtmosphereConfig;
}

const DEFAULT_SCENARIOS = {
  savanna: savannaScenario,
  prairie: prairieScenario,
  forest: forestScenario,
  desert: desertScenario,
} satisfies Record<MatchScenario["biome"], MatchScenario>;

/**
 * Builds the environment, gameplay scenario and ambient particles as one unit.
 * The returned references describe the exact scene that the Client must update
 * and dispose when the selected biome changes.
 */
export function createBiomeScene(
  biome: MatchScenario["biome"],
  windTime: { readonly value: number },
  scenarioOverride?: MatchScenario,
): BiomeScene {
  const scenario = scenarioOverride ?? DEFAULT_SCENARIOS[biome];

  let scene: THREE.Scene;
  let atmosphereConfig: BiomeAtmosphereConfig;

  switch (biome) {
    case "savanna":
      scene = createSavannaEnvironment(scenario, savannaPresentation, windTime);
      atmosphereConfig = savannaPresentation.atmosphere;
      break;
    case "prairie":
      scene = createPrairieEnvironment(
        scenario,
        prairiePresentation,
        undefined,
        windTime,
      );
      atmosphereConfig = prairiePresentation.atmosphere;
      break;
    case "forest":
      scene = createForestEnvironment(
        scenario,
        forestPresentation,
        undefined,
        windTime,
      );
      atmosphereConfig = forestPresentation.atmosphere;
      break;
    case "desert":
      scene = createDesertEnvironment(
        scenario,
        desertPresentation,
        undefined,
        windTime,
      );
      atmosphereConfig = desertPresentation.atmosphere;
      break;
    default: {
      const exhaustiveBiome: never = biome;
      throw new Error(`Unsupported biome: ${exhaustiveBiome}`);
    }
  }

  const atmosphere = createBiomeAtmosphere(biome, atmosphereConfig);
  scene.add(atmosphere);

  return {
    scene,
    scenario,
    atmosphere,
    atmosphereConfig,
  };
}
