import * as THREE from "three";
import type { SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";

export function createSavannaGrass(presentation: SavannaPresentation, random: () => number, windTime: { readonly value: number }, zones: readonly ConcealmentZone[]): THREE.InstancedMesh {
  const config = presentation.decor.grassTufts;
  const geometry = new THREE.ConeGeometry(0.09, 1, 4);
  geometry.translate(0, 0.5, 0);
  const material = new THREE.MeshLambertMaterial({ color: config.color, side: THREE.DoubleSide });
  applyBiomeWind(material, windTime, presentation.wind.amplitude);
  const grass = new THREE.InstancedMesh(geometry, material, config.count);
  grass.name = "savanna-grass-tuft-instances";
  grass.frustumCulled = false;
  grass.receiveShadow = true;
  const transform = new THREE.Object3D();
  for (let index = 0; index < config.count; index += 1) {
    const tall = index < config.tallBladeCount;
    if (tall && zones.length > 0) {
      const zone = zones[index % zones.length];
      const angle = random() * 7;
      const radius = Math.sqrt(random()) * zone.radius;
      transform.position.set(zone.x + Math.cos(angle) * radius, 0, zone.z + Math.sin(angle) * radius);
    } else {
      transform.position.set(random() * config.spreadRadius * 2 - config.spreadRadius, 0, random() * config.spreadRadius * 2 - config.spreadRadius);
    }
    transform.rotation.set((random() * 2 - 1) * config.lean, 0, (random() * 2 - 1) * config.lean);
    const height = tall ? config.tallScale * (0.7 + random() * 0.6) : config.shortScale;
    transform.scale.set(config.width, height, config.width);
    transform.updateMatrix();
    grass.setMatrixAt(index, transform.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
  return grass;
}
