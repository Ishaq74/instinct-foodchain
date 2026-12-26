import * as THREE from "three";
import type { AnimalSpeciesId } from "@/core/types/animal";
import { animalSurfaceMaterial, getAnimalDetailMaterial } from "./animal-materials";
import { createLoftGeometry } from "./geometry/create-loft-geometry";
import type { SharedAnimalModelConfig } from "./animal-model-config";

export const DARK_COAT = "#1d150e";

export function shade(hex: string, x: number, y: number, z: number): THREE.Color {
  return new THREE.Color(hex).multiplyScalar(
    0.92 + 0.13 * Math.sin(x * 91 + z * 57) * Math.sin(y * 73 + z * 39),
  );
}

export interface AnimalModelBuildContext {
  readonly group: THREE.Group;
  readonly geometries: Set<THREE.BufferGeometry>;
  readonly headPivots: THREE.Group[];
  readonly legPivots: Array<{ pivot: THREE.Group; direction: number }>;
  readonly wingPivots: Array<{ pivot: THREE.Group; direction: number }>;
  readonly coat: THREE.Material;
  readonly dark: THREE.Material;
  readonly faceDark: THREE.Material;
  readonly innerEar: THREE.Material;
  readonly pale: THREE.Material;
  readonly eyeLight: THREE.Material;
  addMesh(parent: THREE.Object3D, name: string, geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh;
  addSphere(parent: THREE.Object3D, name: string, material: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number): THREE.Mesh;
  addCylinder(parent: THREE.Object3D, name: string, material: THREE.Material, topRadius: number, bottomRadius: number, height: number, x: number, y: number, z: number): THREE.Mesh;
}

export function createAnimalModelBuildContext(
  speciesId: AnimalSpeciesId,
  config: SharedAnimalModelConfig,
): AnimalModelBuildContext {
  const group = new THREE.Group();
  group.name = `animal-model-${speciesId}`;
  const geometries = new Set<THREE.BufferGeometry>();
  const headPivots: THREE.Group[] = [];
  const legPivots: Array<{ pivot: THREE.Group; direction: number }> = [];
  const wingPivots: Array<{ pivot: THREE.Group; direction: number }> = [];
  const coat = animalSurfaceMaterial;
  const dark = getAnimalDetailMaterial(DARK_COAT);
  const faceDark = getAnimalDetailMaterial(0x140d08);
  const innerEar = getAnimalDetailMaterial(0x6d4334);
  const pale = getAnimalDetailMaterial(0xf5efe0);
  const eyeLight = getAnimalDetailMaterial(0xffffff, 0.8);

  const addMesh = (
    parent: THREE.Object3D,
    name: string,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
  ): THREE.Mesh => {
    if (material === coat && !geometry.getAttribute("color")) {
      const positions = geometry.getAttribute("position");
      const baseColorValue = config.birdPresentation?.coat ?? config.quadrupedShape?.coat;
      if (!baseColorValue) {
        throw new Error(`No coat colour is defined for "${speciesId}".`);
      }
      const baseColor = new THREE.Color(baseColorValue);
      const colors = new Float32Array(positions.count * 3);
      for (let index = 0; index < positions.count; index += 1) {
        colors[index * 3] = baseColor.r;
        colors[index * 3 + 1] = baseColor.g;
        colors[index * 3 + 2] = baseColor.b;
      }
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    parent.add(mesh);
    geometries.add(geometry);
    return mesh;
  };

  const addSphere = (
    parent: THREE.Object3D,
    name: string,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
  ): THREE.Mesh => {
    const mesh = addMesh(parent, name, new THREE.SphereGeometry(1, 10, 8), material);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    return mesh;
  };

  const addCylinder = (
    parent: THREE.Object3D,
    name: string,
    material: THREE.Material,
    topRadius: number,
    bottomRadius: number,
    height: number,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh => {
    const mesh = addMesh(
      parent,
      name,
      new THREE.CylinderGeometry(topRadius, bottomRadius, height, 6),
      material,
    );
    mesh.position.set(x, y, z);
    return mesh;
  };

  return {
    group,
    geometries,
    headPivots,
    legPivots,
    wingPivots,
    coat,
    dark,
    faceDark,
    innerEar,
    pale,
    eyeLight,
    addMesh,
    addSphere,
    addCylinder,
  };
}
