import * as THREE from "three";
import { getAnimalDetailMaterial } from "./animal-materials";
import { mergeStaticAnimalGeometry } from "./merge-static-animal-geometry";
import { createLoftGeometry } from "./geometry/create-loft-geometry";
import { shade, type AnimalModelBuildContext } from "./create-animal-model-context";
import type { BirdAnimalPresentation } from "./animal-model-config";

/** Build bird anatomy and retain the head and wings as independent animation pivots. */
export function buildBirdAnimalModel(
  context: AnimalModelBuildContext,
  presentation: BirdAnimalPresentation,
): void {
  const {
    group, geometries, headPivots, wingPivots, coat, faceDark, addMesh, addSphere,
  } = context;

  const birdPresentation = presentation;
  const birdCoat = birdPresentation.coat;
  const birdBelly = birdPresentation.belly;
  const birdScale = birdPresentation.scale;
  const headAccentStartZ = birdPresentation.headAccentStartZ ?? 0.35;
  const body = createLoftGeometry(
    [
      [-0.62, 0, 0.01], [-0.4, 0, 0.09, 0.07], [0, 0, 0.2, 0.21],
      [0.28, 0.05, 0.17, 0.18], [0.44, 0.1, 0.11], [0.55, 0.11, 0.11],
      [0.66, 0.09, 0.05], [0.7, 0.08, 0.01],
    ],
    (x, y, z, normalY) => {
      const color = normalY < -0.2 && z < 0.4
        ? birdBelly
        : birdPresentation.headAccent && z > headAccentStartZ
          ? birdPresentation.headAccent
          : birdCoat;
      return shade(color, x, y, z);
    },
  );
  addMesh(group, "animal-body", body, coat);

  const head = new THREE.Group();
  head.name = "animal-head";
  group.add(head);
  addSphere(head, "animal-eye--1", faceDark, -0.09, 0.15, 0.57, 0.022, 0.022, 0.022);
  addSphere(head, "animal-eye-1", faceDark, 0.09, 0.15, 0.57, 0.022, 0.022, 0.022);
  const beak = addMesh(head, "animal-beak", new THREE.ConeGeometry(0.05, 0.16, 8),
    getAnimalDetailMaterial(0xe0a81e));
  beak.position.set(0, 0.08, 0.74);
  beak.rotation.x = 1.9;
  mergeStaticAnimalGeometry(head, [], geometries);
  headPivots.push(head);

  const wingShape = new THREE.Shape([
    [0, 0.2], [0.55, 0.28], [1.1, 0.14], [1.5, -0.08], [1.2, -0.1],
    [1.32, -0.24], [1, -0.2], [1.02, -0.36], [0.7, -0.27], [0.5, -0.38], [0, -0.28],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  const tailShape = new THREE.Shape([
    [-0.08, 0], [0.08, 0], [0.24, -0.45], [0, -0.52], [-0.24, -0.45],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  const addFlatFeather = (
    parent: THREE.Object3D,
    name: string,
    shape: THREE.Shape,
    material: THREE.Material,
    z: number,
    vertexColor: THREE.ColorRepresentation,
  ): THREE.Mesh => {
    const geometry = new THREE.ShapeGeometry(shape);
    const positions = geometry.getAttribute("position");
    const color = new THREE.Color(vertexColor);
    const colors = new Float32Array(positions.count * 3);
    for (let index = 0; index < positions.count; index += 1) {
      colors[index * 3] = color.r; colors[index * 3 + 1] = color.g; colors[index * 3 + 2] = color.b;
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mesh = addMesh(parent, name, geometry, material);
    mesh.position.z = z;
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  addFlatFeather(group, "animal-tail-feathers", tailShape, coat, -0.45, birdCoat);
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.name = `animal-wing-${side}`;
    wing.position.set(side * 0.13, 0.07, 0.05);
    group.add(wing);
    addFlatFeather(wing, "animal-wing-shape", wingShape, coat, 0, birdCoat).scale.x = side;
    wingPivots.push({ pivot: wing, direction: side });
  }
  group.scale.setScalar(birdScale);

}
