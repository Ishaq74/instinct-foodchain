import * as THREE from "three";
import { savannaPresentation, type SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";
import { createSavannaTrees } from "@/client/biomes/savanna/create-savanna-trees";

export type RandomSource = () => number;

/**
 * Builds the savanna's large-scale decorative instances.
 * Randomness is injected because these objects are presentation-only and
 * should not consume the gameplay simulation's random stream.
 */
export function createSavannaDecor(
  presentation: SavannaPresentation = savannaPresentation,
  random: RandomSource = createBiomeVisualRandom(0x5a7a11a),
  windTime: { value: number } = { value: 0 },
  concealmentZones: readonly ConcealmentZone[] = savannaPilotScenario.concealmentZones,
): THREE.Group {
  const group = new THREE.Group();
  group.name = "savanna-decor";

  const scatter = (
    name: string,
    geometry: THREE.BufferGeometry,
    color: number,
    count: number,
    place: (transform: THREE.Object3D, index: number) => void,
    material?: THREE.Material,
  ): void => {
    const mesh = new THREE.InstancedMesh(
      geometry,
      material ?? new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }),
      count,
    );
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    const transform = new THREE.Object3D();

    for (let index = 0; index < count; index += 1) {
      transform.position.set(0, 0, 0);
      transform.rotation.set(0, 0, 0);
      transform.scale.set(1, 1, 1);
      place(transform, index);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  };

  const placeAroundCenter = (
    transform: THREE.Object3D,
    spreadRadius: number,
    innerRadius: number,
  ): void => {
    const angle = random() * Math.PI * 2;
    const radius = innerRadius + Math.sqrt(random()) * spreadRadius;
    transform.position.set(
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius,
    );
    transform.rotation.y = random() * Math.PI * 2;
  };

  const rocks = presentation.decor.rocks;
  scatter(
    "savanna-rock-instances",
    new THREE.DodecahedronGeometry(1),
    rocks.color,
    rocks.count,
    (transform) => {
      placeAroundCenter(transform, rocks.spreadRadius, rocks.innerRadius);
      const scale =
        rocks.minimumScale +
        random() * (rocks.maximumScale - rocks.minimumScale);
      transform.scale.set(scale, scale * rocks.verticalScale, scale);
    },
  );

  const grass = presentation.decor.grassTufts;
  const bladeGeometry = new THREE.ConeGeometry(0.09, 1, 4);
  bladeGeometry.translate(0, 0.5, 0);
  const grassMaterial = new THREE.MeshLambertMaterial({
    color: grass.color,
    side: THREE.DoubleSide,
  });
  applyBiomeWind(grassMaterial, windTime, presentation.wind.amplitude);
  const grassInstances = new THREE.InstancedMesh(
    bladeGeometry,
    grassMaterial,
    grass.count,
  );
  grassInstances.name = "savanna-grass-tuft-instances";
  grassInstances.frustumCulled = false;
  grassInstances.receiveShadow = true;
  for (let index = 0; index < grass.count; index += 1) {
    const tall = index < grass.tallBladeCount;
    if (tall && concealmentZones.length > 0) {
      const zone = concealmentZones[index % concealmentZones.length];
      const angle = random() * 7;
      const radius = Math.sqrt(random()) * zone.radius;
      transform.position.set(
        zone.x + Math.cos(angle) * radius,
        0,
        zone.z + Math.sin(angle) * radius,
      );
    } else {
      transform.position.set(
        random() * grass.spreadRadius * 2 - grass.spreadRadius,
        0,
        random() * grass.spreadRadius * 2 - grass.spreadRadius,
      );
    }
    transform.rotation.set(
      (random() * 2 - 1) * grass.lean,
      0,
      (random() * 2 - 1) * grass.lean,
    );
    const height = tall
      ? grass.tallScale * (0.7 + random() * 0.6)
      : grass.shortScale;
    transform.scale.set(grass.width, height, grass.width);
    transform.updateMatrix();
    grassInstances.setMatrixAt(index, transform.matrix);
  }
  grassInstances.instanceMatrix.needsUpdate = true;
  group.add(grassInstances);

  group.add(createSavannaTrees(presentation, random));


  const distant = presentation.decor.distantRocks;
  scatter(
    "savanna-distant-rock-instances",
    new THREE.DodecahedronGeometry(1, 1),
    distant.color,
    distant.count,
    (transform, index) => {
      const angle = Math.floor(index / 6) * 2.1;
      transform.position.set(
        Math.cos(angle) * distant.ringRadius +
          (random() * 2 - 1) * distant.ringJitter,
        distant.minimumHeight +
          random() * (distant.maximumHeight - distant.minimumHeight),
        Math.sin(angle) * distant.ringRadius +
          (random() * 2 - 1) * distant.ringJitter,
      );
      transform.scale.set(
        distant.minimumScale.x +
          random() * (distant.maximumScale.x - distant.minimumScale.x),
        distant.minimumScale.y +
          random() * (distant.maximumScale.y - distant.minimumScale.y),
        distant.minimumScale.z +
          random() * (distant.maximumScale.z - distant.minimumScale.z),
      );
    },
  );

  return group;
}
