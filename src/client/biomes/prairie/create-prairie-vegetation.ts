import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import { createPrairieTrees } from "@/client/biomes/prairie/create-prairie-trees";

export function createPrairieVegetation(
  scene: THREE.Scene,
  presentation: PrairiePresentation,
  random: () => number,
  windTime: { readonly value: number },
  concealmentZones: readonly ConcealmentZone[],
): void {
  const rocks = presentation.rocks;
  const rockInstances = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1),
    new THREE.MeshLambertMaterial({ color: rocks.color }),
    rocks.count,
  );
  rockInstances.name = "prairie-rock-instances";
  rockInstances.frustumCulled = false;
  const transform = new THREE.Object3D();
  for (let index = 0; index < rocks.count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = rocks.innerRadius + Math.sqrt(random()) * rocks.spreadRadius;
    const scale = 0.04 + random() * 0.18;
    transform.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    transform.rotation.set(random() * 0.4, random() * Math.PI, random() * 0.4);
    transform.scale.set(scale, scale * 0.6, scale);
    transform.updateMatrix();
    rockInstances.setMatrixAt(index, transform.matrix);
  }
  rockInstances.instanceMatrix.needsUpdate = true;
  scene.add(rockInstances);

  const grass = presentation.grass;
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
  grassInstances.name = "prairie-grass-instances";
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
      (random() * 2 - 1) * 0.2,
      0,
      (random() * 2 - 1) * 0.2,
    );
    const height = tall
      ? grass.tallScale * (0.7 + random() * 0.6)
      : grass.shortScale;
    transform.scale.set(grass.width, height, grass.width);
    transform.updateMatrix();
    grassInstances.setMatrixAt(index, transform.matrix);
  }
  grassInstances.instanceMatrix.needsUpdate = true;
  scene.add(grassInstances);
  scene.add(createPrairieTrees(presentation, random));

  const hedgerow = presentation.hedgerow;
  const hedgeInstances = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshLambertMaterial({ color: hedgerow.color }),
    hedgerow.count,
  );
  hedgeInstances.name = "prairie-hedgerow-instances";
  hedgeInstances.frustumCulled = false;
  for (let index = 0; index < hedgerow.count; index += 1) {
    const row = index % 4;
    const along = random() * 70 - 35;
    const edge = row < 2 ? -hedgerow.rowOffset : hedgerow.rowOffset;
    transform.position.set(row % 2 === 0 ? edge : along, 0.4 + random() * 0.7, row % 2 === 0 ? along : edge);
    transform.rotation.y = random() * Math.PI * 2;
    transform.scale.setScalar(0.7 + random() * 0.6);
    transform.updateMatrix();
    hedgeInstances.setMatrixAt(index, transform.matrix);
  }
  hedgeInstances.instanceMatrix.needsUpdate = true;
  scene.add(hedgeInstances);

  presentation.flowers.colors.forEach((color, colorIndex) => {
    const flowers = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.11, 6),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
      presentation.flowers.countPerColor,
    );
    flowers.name = `prairie-flowers-${colorIndex}`;
    flowers.frustumCulled = false;
    for (let index = 0; index < presentation.flowers.countPerColor; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * presentation.flowers.spreadRadius;
      transform.position.set(Math.cos(angle) * radius, 0.22 + random() * 0.18, Math.sin(angle) * radius);
      transform.rotation.set(-Math.PI / 2, 0, random() * Math.PI);
      transform.scale.setScalar(0.7 + random() * 0.6);
      transform.updateMatrix();
      flowers.setMatrixAt(index, transform.matrix);
    }
    flowers.instanceMatrix.needsUpdate = true;
    scene.add(flowers);
  });

  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(9, 32),
    new THREE.MeshStandardMaterial({
      color: 0x4b7f99,
      emissive: 0x10252c,
      roughness: 0.3,
      metalness: 0.1,
    }),
  );
  pond.name = "prairie-pond";
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(22, 0.06, 18);
  scene.add(pond);

  const hills = presentation.hills;
  const hillInstances = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 14, 8),
    new THREE.MeshLambertMaterial({ color: hills.color }),
    hills.count,
  );
  hillInstances.name = "prairie-distant-hills";
  hillInstances.frustumCulled = false;
  for (let index = 0; index < hills.count; index += 1) {
    const angle = (index / hills.count) * Math.PI * 2;
    transform.position.set(
      Math.cos(angle) * hills.ringRadius,
      -1,
      Math.sin(angle) * hills.ringRadius,
    );
    transform.rotation.y = -angle;
    transform.scale.set(9 + random() * 7, 5 + random() * 6, 22 + random() * 12);
    transform.updateMatrix();
    hillInstances.setMatrixAt(index, transform.matrix);
  }
  hillInstances.instanceMatrix.needsUpdate = true;
  scene.add(hillInstances);
}
