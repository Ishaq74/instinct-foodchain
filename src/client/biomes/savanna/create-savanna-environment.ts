import * as THREE from "three";
import { savannaPresentation, type SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";
import type { PilotScenario } from "@/client/biomes/pilot-scenario";
import { createSavannaDecor } from "@/client/biomes/savanna/create-savanna-decor";
import { createSavannaSky } from "@/client/biomes/savanna/create-savanna-sky";
import { createSavannaGround } from "@/client/biomes/savanna/create-savanna-ground";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";

/**
 * Builds the Three.js scene for the current savanna pilot.
 * Gameplay coordinates come from PilotScenario; visual values come from
 * SavannaPresentation. This module owns the scene objects it creates.
 */
export function createSavannaEnvironment(
  scenario: PilotScenario = savannaPilotScenario,
  presentation: SavannaPresentation = savannaPresentation,
  windTime: { value: number } = { value: 0 },
  random: () => number = createBiomeVisualRandom(0x5a7a11a),
): THREE.Scene {
  if (scenario.biome !== "savanna") {
    throw new Error('The savanna environment requires a "savanna" scenario.');
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(presentation.scene.backgroundColor);
  scene.fog = new THREE.Fog(
    presentation.scene.fog.color,
    presentation.scene.fog.near,
    presentation.scene.fog.far,
  );

  const hemisphere = presentation.lighting.hemisphere;
  const hemisphereLight = new THREE.HemisphereLight(
    hemisphere.skyColor,
    hemisphere.groundColor,
    hemisphere.intensity,
  );
  hemisphereLight.name = "savanna-hemisphere-light";
  scene.add(hemisphereLight);
  scene.add(createSavannaSky(presentation));

  const sun = presentation.lighting.sun;
  const sunlight = new THREE.DirectionalLight(sun.color, sun.intensity);
  sunlight.name = "savanna-sunlight";
  sunlight.position.set(sun.position.x, sun.position.y, sun.position.z);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(sun.shadowMapSize, sun.shadowMapSize);
  scene.add(sunlight);

  scene.add(createSavannaGround(presentation));

  const concealment = new THREE.Group();
  concealment.name = "savanna-concealment";
  const zoneMaterial = new THREE.MeshStandardMaterial({
    color: presentation.concealment.patchColor,
    roughness: presentation.concealment.patchRoughness,
    transparent: true,
    opacity: presentation.concealment.patchOpacity,
  });
  const grassMaterial = new THREE.MeshStandardMaterial({
    color: presentation.concealment.grassColor,
    roughness: presentation.concealment.grassRoughness,
  });
  const grassGeometry = new THREE.ConeGeometry(
    presentation.concealment.grassBladeRadius,
    presentation.concealment.grassBladeHeight,
    presentation.concealment.grassBladeSegments,
  );

  for (const [zoneIndex, zone] of scenario.concealmentZones.entries()) {
    const patch = new THREE.Mesh(
      new THREE.CircleGeometry(zone.radius, 32),
      zoneMaterial,
    );
    patch.name = `savanna-concealment-patch-${zoneIndex}`;
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(zone.x, 0.025, zone.z);
    concealment.add(patch);

    for (
      let index = 0;
      index < presentation.concealment.bladesPerZone;
      index += 1
    ) {
      const angle =
        (index / presentation.concealment.bladesPerZone) * Math.PI * 2;
      const radius = zone.radius * (0.35 + (index % 3) * 0.15);
      const blade = new THREE.Mesh(grassGeometry, grassMaterial);
      blade.position.set(
        zone.x + Math.cos(angle) * radius,
        0.55,
        zone.z + Math.sin(angle) * radius,
      );
      blade.rotation.z = Math.sin(index * 3) * 0.18;
      concealment.add(blade);
    }
  }
  scene.add(concealment);

  const refuge = new THREE.Group();
  refuge.name = "savanna-refuge";
  const refugeMaterial = new THREE.MeshStandardMaterial({
    color: presentation.refuge.ringColor,
    emissive: presentation.refuge.ringEmissiveColor,
    roughness: presentation.refuge.ringRoughness,
  });
  const refugeRing = new THREE.Mesh(
    new THREE.TorusGeometry(
      presentation.refuge.ringRadius,
      presentation.refuge.ringTube,
      presentation.refuge.ringRadialSegments,
      presentation.refuge.ringTubularSegments,
    ),
    refugeMaterial,
  );
  refugeRing.name = "savanna-refuge-ring";
  refugeRing.rotation.x = Math.PI / 2;
  refugeRing.position.set(scenario.refuge.x, 0.25, scenario.refuge.z);
  refuge.add(refugeRing);

  const refugeBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(
      presentation.refuge.beaconRadius,
      presentation.refuge.beaconRadius,
      presentation.refuge.beaconHeight,
      presentation.refuge.beaconSegments,
    ),
    new THREE.MeshBasicMaterial({
      color: presentation.refuge.beaconColor,
      transparent: true,
      opacity: presentation.refuge.beaconOpacity,
      depthWrite: false,
    }),
  );
  refugeBeacon.name = "savanna-refuge-beacon";
  refugeBeacon.position.set(
    scenario.refuge.x,
    presentation.refuge.beaconHeight / 2,
    scenario.refuge.z,
  );
  refuge.add(refugeBeacon);
  scene.add(refuge);
  scene.add(createSavannaDecor(presentation, random, windTime, scenario.concealmentZones));

  return scene;
}
