import type * as THREE from "three";
import type { QuadrupedShape } from "./animal-shape";

export interface AnimalHeadDetailsContext {
  readonly shape: QuadrupedShape;
  readonly dark: THREE.Material;
  readonly pale: THREE.Material;
  readonly coat: THREE.Material;
  addCylinder(
    parent: THREE.Object3D,
    name: string,
    material: THREE.Material,
    topRadius: number,
    bottomRadius: number,
    height: number,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh;
  addMesh(
    parent: THREE.Object3D,
    name: string,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
  ): THREE.Mesh;
  addSphere(
    parent: THREE.Object3D,
    name: string,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
  ): THREE.Mesh;
  getDetailMaterial(color: THREE.ColorRepresentation): THREE.Material;
  createLoftGeometry(
    rings: readonly (readonly number[])[],
    colorAt: (x: number, y: number, z: number, normalY: number) => THREE.Color,
  ): THREE.BufferGeometry;
}

export type AnimalHeadDetailsBuilder = (
  head: THREE.Group,
  context: AnimalHeadDetailsContext,
) => void;
