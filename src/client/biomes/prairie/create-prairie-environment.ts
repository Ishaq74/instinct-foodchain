import * as THREE from "three";
import { prairiePilotScenario } from "@/client/biomes/prairie/prairie-pilot";
import type { PilotScenario } from "@/client/biomes/pilot-scenario";
import { prairiePresentation, type PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { createPrairieSky } from "@/client/biomes/prairie/create-prairie-sky";
import { createPrairieGround } from "@/client/biomes/prairie/create-prairie-ground";
import { createPrairieVegetation } from "@/client/biomes/prairie/create-prairie-vegetation";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";

export type PrairieRandomSource = () => number;

/**
 * Builds the prairie scene from independent gameplay and presentation data.
 * The injected random source affects decoration only, never Core simulation.
 */
export function createPrairieEnvironment(
  scenario: PilotScenario = prairiePilotScenario,
  presentation: PrairiePresentation = prairiePresentation,
  random: PrairieRandomSource = createBiomeVisualRandom(0x9a411e),
  windTime: { readonly value: number } = { value: 0 },
): THREE.Scene {
  if (scenario.biome !== "prairie") {
    throw new Error('The prairie environment requires a "prairie" scenario.');
  }

  const scene = new THREE.Scene();
  scene.name = "prairie-scene";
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
  hemisphere.name = "prairie-hemisphere-light";
  scene.add(hemisphere);

  const sunlight = new THREE.DirectionalLight(
    presentation.lighting.sunColor,
    presentation.lighting.sunIntensity,
  );
  sunlight.name = "prairie-sunlight";
  sunlight.position.set(
    presentation.lighting.sunPosition.x,
    presentation.lighting.sunPosition.y,
    presentation.lighting.sunPosition.z,
  );
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(1024, 1024);
  scene.add(sunlight);

  scene.add(createPrairieSky(presentation));

  scene.add(createPrairieGround(presentation, random));

  createPrairieVegetation(scene, presentation, random, windTime, scenario.concealmentZones);

  const concealment = new THREE.Group();
  concealment.name = "prairie-concealment";
  const concealmentMaterial = new THREE.MeshStandardMaterial({
    color: 0x9ccc5a,
    roughness: 1,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  for (const [zoneIndex, zone] of scenario.concealmentZones.entries()) {
    const patch = new THREE.Mesh(
      new THREE.CircleGeometry(zone.radius, 32),
      concealmentMaterial,
    );
    patch.name = `prairie-concealment-patch-${zoneIndex}`;
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(zone.x, 0.025, zone.z);
    concealment.add(patch);
  }
  scene.add(concealment);

  const refuge = new THREE.Group();
  refuge.name = "prairie-refuge";
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.18, 8, 48),
    new THREE.MeshStandardMaterial({
      color: presentation.refuge.ringColor,
      emissive: 0x445020,
      roughness: 0.55,
    }),
  );
  ring.name = "prairie-refuge-ring";
  ring.rotation.x = Math.PI / 2;
  ring.position.set(scenario.refuge.x, 0.25, scenario.refuge.z);
  refuge.add(ring);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 9, 12),
    new THREE.MeshBasicMaterial({
      color: presentation.refuge.beaconColor,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  beacon.name = "prairie-refuge-beacon";
  beacon.position.set(scenario.refuge.x, 4.5, scenario.refuge.z);
  refuge.add(beacon);
  scene.add(refuge);

  return scene;
}
