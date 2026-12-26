import * as THREE from "three";
import type { ForestPresentation } from "@/client/biomes/forest/forest-presentation";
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

/**
 * Builds a temperate conifer forest.

export function createForestVegetation(
  scene: THREE.Scene,
  presentation: ForestPresentation,
  random: () => number,
  windTime: { readonly value: number },
): void {
  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: presentation.trees.trunkColor,
    roughness: 1,
  });
  const trunkGeometry = new THREE.CylinderGeometry(0.36, 0.55, 1, 7);
  const treePlacements: Array<{ x: number; z: number; height: number; radius: number }> = [];
  for (let index = 0; index < presentation.trees.count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 20 + random() * 105;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    treePlacements.push({
      x,
      z,
      height: presentation.trees.minimumHeight + random() * presentation.trees.heightVariation,
      radius: presentation.trees.canopyRadius * (0.8 + random() * 0.55),
    });
  }

  createInstances(
    scene,
    "forest-tree-trunks",
    trunkGeometry,
    trunkMaterial,
    treePlacements.length,
    (index, transform) => {
      const tree = treePlacements[index];
      transform.position.set(tree.x, tree.height / 2, tree.z);
      transform.scale.set(1, tree.height, 1);
      transform.rotation.set(0, 0, 0);
    },
  );

  const canopyGeometry = new THREE.IcosahedronGeometry(1, 1);
  const canopyMaterials = presentation.trees.canopyColors.map((color) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 1 });
    applyBiomeWind(material, windTime, presentation.wind.amplitude * 0.7);
    return material;
  });
  for (let colorIndex = 0; colorIndex < canopyMaterials.length; colorIndex += 1) {
    const selectedTrees = treePlacements.filter((_, index) =>
      index % canopyMaterials.length === colorIndex
    );
    createInstances(
      scene,
      `forest-tree-canopy-${colorIndex}`,
      canopyGeometry,
      canopyMaterials[colorIndex],
      selectedTrees.length,
      (index, transform) => {
        const tree = selectedTrees[index];
        transform.position.set(tree.x, tree.height + tree.radius * 0.45, tree.z);
        transform.scale.set(tree.radius, tree.radius * 1.15, tree.radius);
        transform.rotation.set(0, (index % 5) * 0.3, 0);
      },
    );
  }

  const shrubGeometry = new THREE.IcosahedronGeometry(1, 1);
  const shrubMaterials = presentation.understory.shrubColors.map((color) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 1 });
    applyBiomeWind(material, windTime, presentation.wind.amplitude);
    return material;
  });
  for (let colorIndex = 0; colorIndex < shrubMaterials.length; colorIndex += 1) {
    const baseCount = Math.floor(
      presentation.understory.shrubCount / shrubMaterials.length,
    );
    const remainder = presentation.understory.shrubCount % shrubMaterials.length;
    const count = baseCount + (colorIndex < remainder ? 1 : 0);
    createInstances(
      scene,
      `forest-understory-${colorIndex}`,
      shrubGeometry,
      shrubMaterials[colorIndex],
      count,
      (_, transform) => {
        const angle = random() * Math.PI * 2;
        const radius = 10 + random() * 92;
        transform.position.set(Math.cos(angle) * radius, 0.45, Math.sin(angle) * radius);
        const size = 0.45 + random() * 0.9;
        transform.scale.set(size * 1.2, size, size);
        transform.rotation.set(0, random() * Math.PI, 0);
      },
    );
  }

  const fernMaterial = new THREE.MeshStandardMaterial({
    color: presentation.understory.fernColor,
    roughness: 1,
  });
  applyBiomeWind(fernMaterial, windTime, presentation.wind.amplitude * 1.2);
  createInstances(
    scene,
    "forest-fern-instances",
    new THREE.ConeGeometry(0.55, 1.5, 5),
    fernMaterial,
    presentation.understory.fernCount,
    (_, transform) => {
      const angle = random() * Math.PI * 2;
      const radius = 7 + random() * 76;
      transform.position.set(Math.cos(angle) * radius, 0.55, Math.sin(angle) * radius);
      transform.scale.set(0.8 + random() * 0.8, 0.7 + random() * 0.7, 0.8 + random() * 0.8);
      transform.rotation.set(0, random() * Math.PI, 0);
    },
  );

  const rockMaterial = new THREE.MeshStandardMaterial({
    color: presentation.rocks.color,
    roughness: 1,
  });
  createInstances(
    scene,
    "forest-rock-instances",
    new THREE.IcosahedronGeometry(1, 0),
    rockMaterial,
    presentation.rocks.count,
    (_, transform) => {
      const angle = random() * Math.PI * 2;
      const radius = 14 + random() * 95;
      const size = 0.25 + random() * 1.1;
      transform.position.set(Math.cos(angle) * radius, size * 0.35, Math.sin(angle) * radius);
      transform.scale.set(size * 1.4, size * 0.7, size);
      transform.rotation.set(random() * 0.3, random() * Math.PI, random() * 0.2);
    },
  );

  const logMaterial = new THREE.MeshStandardMaterial({
    color: presentation.logs.color,
    roughness: 1,
  });
  createInstances(
    scene,
    "forest-fallen-logs",
    new THREE.CylinderGeometry(0.28, 0.32, 1, 8),
    logMaterial,
    presentation.logs.count,
    (_, transform) => {
      const angle = random() * Math.PI * 2;
      const radius = 18 + random() * 88;
      const length = 2.5 + random() * 4;
      transform.position.set(Math.cos(angle) * radius, 0.3, Math.sin(angle) * radius);
      transform.scale.set(1, length, 1);
      transform.rotation.set(Math.PI / 2, 0, random() * Math.PI);
    },
  );

  const concealment = new THREE.Group();
}
