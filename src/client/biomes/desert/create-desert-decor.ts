import * as THREE from "three";
import type { DesertPresentation } from "@/client/biomes/desert/desert-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";

function createInstances(
  scene: THREE.Scene,
  name: string,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  count: number,
  configure: (index: number, transform: THREE.Object3D) => void,
): THREE.InstancedMesh {
  const instances = new THREE.InstancedMesh(geometry, material, count);
  instances.name = name;
  instances.castShadow = true;
  instances.receiveShadow = true;
  const transform = new THREE.Object3D();

  for (let index = 0; index < count; index += 1) {
    configure(index, transform);
    transform.updateMatrix();
    instances.setMatrixAt(index, transform.matrix);
  }

  instances.instanceMatrix.needsUpdate = true;
  instances.frustumCulled = false;
  scene.add(instances);
  return instances;
}

/** Builds the desert environment; randomness affects decoration, never Core. */

export function createDesertDecor(
  scene: THREE.Scene,
  presentation: DesertPresentation,
  random: () => number,
  windTime: { readonly value: number },
): void {
  const rockMaterial = new THREE.MeshStandardMaterial({
    color: presentation.rocks.color,
    roughness: 1,
  });
  createInstances(
    scene,
    "desert-rock-instances",
    new THREE.DodecahedronGeometry(1, 0),
    rockMaterial,
    presentation.rocks.count,
    (_, transform) => {
      const angle = random() * Math.PI * 2;
      const radius = 14 + random() * 105;
      const size = 0.3 + random() * 1.5;
      transform.position.set(Math.cos(angle) * radius, size * 0.35, Math.sin(angle) * radius);
      transform.scale.set(size * 1.4, size * 0.8, size);
      transform.rotation.set(random() * 0.3, random() * Math.PI, random() * 0.2);
    },
  );

  const scrubMaterials = presentation.scrub.colors.map((value) => {
    const material = new THREE.MeshStandardMaterial({ color: value, roughness: 1 });
    applyBiomeWind(material, windTime, presentation.wind.amplitude);
    return material;
  });
  const scrubGeometry = new THREE.IcosahedronGeometry(1, 1);
  for (let colorIndex = 0; colorIndex < scrubMaterials.length; colorIndex += 1) {
    const baseCount = Math.floor(presentation.scrub.count / scrubMaterials.length);
    const remainder = presentation.scrub.count % scrubMaterials.length;
    const count = baseCount + (colorIndex < remainder ? 1 : 0);
    createInstances(
      scene,
      `desert-scrub-${colorIndex}`,
      scrubGeometry,
      scrubMaterials[colorIndex],
      count,
      (_, transform) => {
        const angle = random() * Math.PI * 2;
        const radius = 9 + random() * 88;
        const size = 0.35 + random() * 0.85;
        transform.position.set(Math.cos(angle) * radius, size * 0.45, Math.sin(angle) * radius);
        transform.scale.set(size * 1.3, size * 0.7, size);
        transform.rotation.set(0, random() * Math.PI, 0);
      },
    );
  }

  const cactusMaterial = new THREE.MeshStandardMaterial({
    color: presentation.cacti.color,
    roughness: 1,
  });
  const cactusGeometry = new THREE.CylinderGeometry(0.16, 0.23, 1, 7);
  createInstances(
    scene,
    "desert-cactus-trunks",
    cactusGeometry,
    cactusMaterial,
    presentation.cacti.count,
    (_, transform) => {
      const angle = random() * Math.PI * 2;
      const radius = 25 + random() * 100;
      const height = 1.8 + random() * 2.2;
      transform.position.set(Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius);
      transform.scale.set(1, height, 1);
      transform.rotation.set(0, random() * Math.PI, 0);
    },
  );

  const concealment = new THREE.Group();
}
