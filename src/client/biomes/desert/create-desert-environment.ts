import * as THREE from "three";
import { desertPilotScenario } from "@/client/biomes/desert/desert-pilot";
import type { PilotScenario } from "@/client/biomes/pilot-scenario";
import {
  desertPresentation,
  type DesertPresentation,
} from "@/client/biomes/desert/desert-presentation";
import { createDesertSky } from "@/client/biomes/desert/create-desert-sky";
import { createDesertGround } from "@/client/biomes/desert/create-desert-ground";
import { createDesertDecor } from "@/client/biomes/desert/create-desert-decor";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";

export type DesertRandomSource = () => number;

/**
 * A local visual-only random stream. It keeps decoration generation from
 * consuming Math.random values used by the match simulation.
 */
function createDesertVisualRandom(seed = 0xD35E47): DesertRandomSource {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4_294_967_296;
  };
}


/** Assembles the desert scene from its sky, dunes, decor and gameplay zones. */
export function createDesertEnvironment(
  scenario: PilotScenario = desertPilotScenario,
  presentation: DesertPresentation = desertPresentation,
  random: DesertRandomSource = createBiomeVisualRandom(0xd35e47),
  windTime: { readonly value: number } = { value: 0 },
): THREE.Scene {
  if (scenario.biome !== "desert") {
    throw new Error('The desert environment requires a "desert" scenario.');
  }

  const scene = new THREE.Scene();
  scene.name = "desert-scene";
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
  hemisphere.name = "desert-hemisphere-light";
  scene.add(hemisphere);

  const sunlight = new THREE.DirectionalLight(
    presentation.lighting.sunColor,
    presentation.lighting.sunIntensity,
  );
  sunlight.name = "desert-sunlight";
  sunlight.position.set(
    presentation.lighting.sunPosition.x,
    presentation.lighting.sunPosition.y,
    presentation.lighting.sunPosition.z,
  );
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(1024, 1024);
  scene.add(sunlight);

  scene.add(createDesertSky(presentation));

  scene.add(createDesertGround(presentation, random));

  createDesertDecor(scene, presentation, random, windTime);
  const concealment = new THREE.Group();
  concealment.name = "desert-concealment";
  for (const [index, zone] of scenario.concealmentZones.entries()) {
    const patch = new THREE.Group();
    patch.name = `desert-concealment-zone-${index}`;
    for (let shrub = 0; shrub < 5; shrub += 1) {
      const angle = (shrub / 5) * Math.PI * 2;
      const bush = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.8, 1),
        new THREE.MeshStandardMaterial({
          color: presentation.scrub.colors[shrub % presentation.scrub.colors.length],
          roughness: 1,
        }),
      );
      bush.position.set(
        zone.x + Math.cos(angle) * zone.radius * 0.5,
        0.45,
        zone.z + Math.sin(angle) * zone.radius * 0.5,
      );
      bush.scale.set(1.6, 0.8, 1.3);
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
      emissiveIntensity: 0.5,
    }),
  );
  refugeRing.name = "desert-refuge-ring";
  refugeRing.rotation.x = Math.PI / 2;
  refugeRing.position.set(scenario.refuge.x, 0.2, scenario.refuge.z);
  scene.add(refugeRing);

  const refugeBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.5, 5, 12),
    new THREE.MeshBasicMaterial({
      color: presentation.refuge.beaconColor,
      transparent: true,
      opacity: 0.38,
    }),
  );
  refugeBeacon.name = "desert-refuge-beacon";
  refugeBeacon.position.set(scenario.refuge.x, 2.5, scenario.refuge.z);
  scene.add(refugeBeacon);

  return scene;
}
