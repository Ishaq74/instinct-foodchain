import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";

export function createPrairieGrass(
  presentation: PrairiePresentation,
  random: () => number,
  windTime: { readonly value: number },
  concealmentZones: readonly ConcealmentZone[],
): THREE.InstancedMesh {
  const config = presentation.grass;
  const geometry = new THREE.ConeGeometry(0.09, 1, 4);
  geometry.translate(0, 0.5, 0);
  const material = new THREE.MeshLambertMaterial({ color: config.color, side: THREE.DoubleSide });
  applyBiomeWind(material, windTime, presentation.wind.amplitude);
  const grass = new THREE.InstancedMesh(geometry, material, config.count);
  grass.name = "prairie-grass-instances";
  grass.frustumCulled = false;
  grass.receiveShadow = true;
  const transform = new THREE.Object3D();

  for (let index = 0; index < config.count; index += 1) {
    const tall = index < config.tallBladeCount;
    if (tall && concealmentZones.length > 0) {
      const zone = concealmentZones[index % concealmentZones.length];
      const angle = random() * 7;
      const radius = Math.sqrt(random()) * zone.radius;
      transform.position.set(zone.x + Math.cos(angle) * radius, 0, zone.z + Math.sin(angle) * radius);
    } else {
      transform.position.set(random() * config.spreadRadius * 2 - config.spreadRadius, 0, random() * config.spreadRadius * 2 - config.spreadRadius);
    }
    transform.rotation.set((random() * 2 - 1) * 0.2, 0, (random() * 2 - 1) * 0.2);
    const height = tall ? config.tallScale * (0.7 + random() * 0.6) : config.shortScale;
    transform.scale.set(config.width, height, config.width);
    transform.updateMatrix();
    grass.setMatrixAt(index, transform.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
  return grass;
}
