import * as THREE from "three";
import { forestPilotScenario } from "@/client/biomes/forest/forest-pilot";
import type { PilotScenario } from "@/client/biomes/pilot-scenario";
import {
  forestPresentation,
  type ForestPresentation,
} from "@/client/biomes/forest/forest-presentation";
import { createForestSky } from "@/client/biomes/forest/create-forest-sky";
import { createForestGround } from "@/client/biomes/forest/create-forest-ground";
import { createForestVegetation } from "@/client/biomes/forest/create-forest-vegetation";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";

export type ForestRandomSource = () => number;

/**
 * Assembles the forest scene from its sky, ground, vegetation and gameplay zones.
 */
export function createForestEnvironment(
  scenario: PilotScenario = forestPilotScenario,
  presentation: ForestPresentation = forestPresentation,
  random: ForestRandomSource = createBiomeVisualRandom(0xf04e57),
  windTime: { readonly value: number } = { value: 0 },
): THREE.Scene {
  if (scenario.biome !== "forest") {
    throw new Error('The forest environment requires a "forest" scenario.');
  }

  const scene = new THREE.Scene();
  scene.name = "forest-scene";
  scene.background = new THREE.Color(presentation.scene.backgroundColor);
  scene.fog = new THREE.Fog(
    presentation.scene.fogColor,
    presentation.scene.fogNear,
    presentation.scene.fogFar,
  );

  const hemisphere = new THREE.HemisphereLight(
    presentation.lighting.hemisphereSky,
    presentation.lighting.hemisphereGround,
    presentation.lighting.hemisphereIntensity,
  );
  hemisphere.name = "forest-hemisphere-light";
  scene.add(hemisphere);

  const sunlight = new THREE.DirectionalLight(
    presentation.lighting.sunColor,
    presentation.lighting.sunIntensity,
  );
  sunlight.name = "forest-sunlight";
  sunlight.position.set(
    presentation.lighting.sunPosition.x,
    presentation.lighting.sunPosition.y,
    presentation.lighting.sunPosition.z,
  );
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(1024, 1024);
  scene.add(sunlight);

  scene.add(createForestSky(presentation));

  scene.add(createForestGround(presentation));

  createForestVegetation(scene, presentation, random, windTime);
  const concealment = new THREE.Group();
  concealment.name = "forest-concealment";
  for (const [index, zone] of scenario.concealmentZones.entries()) {
    const patch = new THREE.Group();
    patch.name = `forest-concealment-zone-${index}`;
    for (let shrub = 0; shrub < 7; shrub += 1) {
      const angle = (shrub / 7) * Math.PI * 2;
      const bush = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 1),
        new THREE.MeshStandardMaterial({
          color: presentation.understory.shrubColors[shrub % presentation.understory.shrubColors.length],
          roughness: 1,
        }),
      );
      bush.position.set(
        zone.x + Math.cos(angle) * zone.radius * 0.55,
        0.65,
        zone.z + Math.sin(angle) * zone.radius * 0.55,
      );
      bush.scale.set(1.7, 1.1, 1.5);
      bush.castShadow = true;
      patch.add(bush);
    }
    concealment.add(patch);
  }
  scene.add(concealment);

  const refugeRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.22, 10, 48),
    new THREE.MeshStandardMaterial({
      color: presentation.refuge.ringColor,
      emissive: presentation.refuge.ringColor,
      emissiveIntensity: 0.45,
    }),
  );
  refugeRing.name = "forest-refuge-ring";
  refugeRing.rotation.x = Math.PI / 2;
  refugeRing.position.set(scenario.refuge.x, 0.2, scenario.refuge.z);
  scene.add(refugeRing);

  const refugeBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.5, 5, 12),
    new THREE.MeshBasicMaterial({
      color: presentation.refuge.beaconColor,
      transparent: true,
      opacity: 0.35,
    }),
  );
  refugeBeacon.name = "forest-refuge-beacon";
  refugeBeacon.position.set(scenario.refuge.x, 2.5, scenario.refuge.z);
  scene.add(refugeBeacon);

  return scene;
}
