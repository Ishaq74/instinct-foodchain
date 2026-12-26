import * as THREE from "three";
import type { AnimalSpeciesId } from "@/core/types/animal";
import { QUADRUPED_SHAPES } from "./quadruped-shapes";
import { animalSurfaceMaterial, getAnimalDetailMaterial } from "./animal-materials";
import { mergeStaticAnimalGeometry } from "./merge-static-animal-geometry";
import type { AnimalModel } from "./animal-model";
import { falconPresentation } from "../falcon/model";
import { goldenEaglePresentation } from "../golden-eagle/model";

const DARK_COAT = "#1d150e";
const clamp = (value: number, minimum: number, maximum: number): number =>
  Math.max(minimum, Math.min(maximum, value));

function interpolateCatmullRom(
  before: number,
  start: number,
  end: number,
  after: number,
  amount: number,
): number {
  const amountSquared = amount * amount;
  const amountCubed = amountSquared * amount;
  return 0.5 * (
    2 * start +
    (end - before) * amount +
    (2 * before - 5 * start + 4 * end - after) * amountSquared +
    (3 * start - before - 3 * end + after) * amountCubed
  );
}

function createLoftGeometry(
  rings: readonly (readonly number[])[],
  paint: (x: number, y: number, z: number, normalY: number) => THREE.Color,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const radialSegments = 12;
  let longitudinalSegments = 0;

  for (let ringIndex = 0; ringIndex < rings.length - 1; ringIndex += 1) {
    const subdivisions = ringIndex === rings.length - 2 ? 5 : 4;
    for (let step = 0; step < subdivisions; step += 1) {
      const amount = step / (subdivisions - 1);
      const values = [0, 1, 2, 3].map((component) => {
        const samples = [-1, 0, 1, 2].map((offset) => {
          const ring = rings[clamp(ringIndex + offset, 0, rings.length - 1)];
          if (component === 3 && ring[3] === undefined) return ring[2];
          return ring[component] ?? 0;
        });
        if (component === 0) return samples[1] + (samples[2] - samples[1]) * amount;
        return clamp(
          interpolateCatmullRom(samples[0], samples[1], samples[2], samples[3], amount),
          Math.min(samples[1], samples[2]),
          Math.max(samples[1], samples[2]),
        );
      });

      for (let radialIndex = 0; radialIndex < radialSegments; radialIndex += 1) {
        const angle = radialIndex / radialSegments * Math.PI * 2;
        const x = Math.max(0.004, values[2]) * Math.cos(angle);
        const y = values[1] + Math.max(0.004, values[3]) * Math.sin(angle);
        const color = paint(x, y, values[0], Math.sin(angle));
        positions.push(x, y, values[0]);
        colors.push(color.r, color.g, color.b);
      }
      longitudinalSegments += 1;
    }
  }

  for (let segment = 0; segment < longitudinalSegments - 1; segment += 1) {
    for (let radial = 0; radial < radialSegments; radial += 1) {
      const current = segment * radialSegments + radial;
      const next = segment * radialSegments + (radial + 1) % radialSegments;
      indices.push(current, next, current + radialSegments);
      indices.push(next, next + radialSegments, current + radialSegments);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function shade(hex: string, x: number, y: number, z: number): THREE.Color {
  return new THREE.Color(hex).multiplyScalar(
    0.92 + 0.13 * Math.sin(x * 91 + z * 57) * Math.sin(y * 73 + z * 39),
  );
}

export function createSharedAnimalModel(speciesId: AnimalSpeciesId): AnimalModel {
  if (
    speciesId !== "falcon" &&
    speciesId !== "golden-eagle" &&
    !Object.prototype.hasOwnProperty.call(QUADRUPED_SHAPES, speciesId)
  ) {
    throw new Error(`No 3D model is defined for "${speciesId}".`);
  }

  const group = new THREE.Group();
  group.name = `animal-model-${speciesId}`;
  const geometries = new Set<THREE.BufferGeometry>();
  const legPivots: Array<{ pivot: THREE.Group; direction: number }> = [];
  const wingPivots: Array<{ pivot: THREE.Group; direction: number }> = [];
  let animationPhase = 0;
  let animationTime = 0;

  const addMesh = (
    parent: THREE.Object3D,
    name: string,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
  ): THREE.Mesh => {
    if (material === coat && !geometry.getAttribute("color")) {
      const positions = geometry.getAttribute("position");
      const baseColor = new THREE.Color(
        speciesId === "falcon" ? falconPresentation.coat
          : speciesId === "golden-eagle" ? goldenEaglePresentation.coat
            : QUADRUPED_SHAPES[speciesId].coat,
      );
      const colors = new Float32Array(positions.count * 3);
      for (let index = 0; index < positions.count; index += 1) {
        colors[index * 3] = baseColor.r; colors[index * 3 + 1] = baseColor.g; colors[index * 3 + 2] = baseColor.b;
      }
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name; mesh.castShadow = true; parent.add(mesh); geometries.add(geometry); return mesh;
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
    const mesh = addMesh(
      parent,
      name,
      new THREE.SphereGeometry(1, 10, 8),
      material,
    );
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

  const coat = animalSurfaceMaterial;
  const dark = getAnimalDetailMaterial(DARK_COAT);
  const faceDark = getAnimalDetailMaterial(0x140d08);
  const innerEar = getAnimalDetailMaterial(0x6d4334);
  const pale = getAnimalDetailMaterial(0xf5efe0);
  const eyeLight = getAnimalDetailMaterial(0xffffff, 0.8);

  if (speciesId === "falcon" || speciesId === "golden-eagle") {
    const isEagle = speciesId === "golden-eagle";
    const birdPresentation = isEagle ? goldenEaglePresentation : falconPresentation;
    const birdCoat = birdPresentation.coat;
    const birdBelly = birdPresentation.belly;
    const birdScale = birdPresentation.scale;
    const body = createLoftGeometry(
      [
        [-0.62, 0, 0.01], [-0.4, 0, 0.09, 0.07], [0, 0, 0.2, 0.21],
        [0.28, 0.05, 0.17, 0.18], [0.44, 0.1, 0.11], [0.55, 0.11, 0.11],
        [0.66, 0.09, 0.05], [0.7, 0.08, 0.01],
      ],
      (x, y, z, normalY) => shade(normalY < -0.2 && z < 0.4 ? birdBelly : isEagle && z > 0.35 ? "#c99b45" : birdCoat, x, y, z),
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
  } else {
    const shape = QUADRUPED_SHAPES[speciesId];
    const isHopper = speciesId === "rabbit" || speciesId === "hare" || speciesId === "jerboa";
    const coatColor = shape.coat;
    const bellyColor = shape.belly;
    const paintBody = (x: number, y: number, z: number, normalY: number): THREE.Color => {
      let color = normalY < -0.45 ? bellyColor : coatColor;
      if (shape.pattern === "stripe" && Math.sin(z * 26 + y * 7 + Math.abs(x) * 5) > 0.25) color = DARK_COAT;
      if (shape.pattern === "spot" && Math.sin(x * 43) * Math.sin(y * 47 + 1) * Math.sin(z * 39) > 0.22) color = DARK_COAT;
      if (shape.pattern === "flank" && normalY < -0.2 && normalY > -0.48 && Math.abs(z) < shape.length * 0.8) color = "#3a2314";
      if (shape.pattern === "rump" && z < -shape.length * 0.92) color = bellyColor;
      return shade(color, x, y, z);
    };
    const body = createLoftGeometry(
      [
        [-shape.length - shape.bodyRadius * 0.6, shape.height, 0.01],
        [-shape.length, shape.height, shape.bodyRadius * 0.75, shape.bodyRadius * 0.85],
        [-shape.length * 0.55, shape.height + shape.bodyRadius * 0.08, shape.bodyRadius * 0.98, shape.bodyRadius * 1.05],
        [0, shape.height - shape.bodyRadius * 0.08, shape.bodyRadius * 0.8, shape.bodyRadius * 0.85],
        [shape.length * 0.55, shape.height, shape.bodyRadius * 0.95, shape.bodyRadius * 1.18],
        [shape.length, shape.height + shape.neckY * 0.25, shape.bodyRadius * 0.62, shape.bodyRadius * 0.8],
        [shape.length + shape.neckZ * 0.7, shape.height + shape.neckY * 0.8, shape.headRadius * 0.8, shape.headRadius * 0.95],
        [shape.length + shape.neckZ, shape.height + shape.neckY, shape.headRadius * 0.6],
        [shape.length + shape.neckZ + 0.03, shape.height + shape.neckY, 0.01],
      ],
      paintBody,
    );
    addMesh(group, "animal-body", body, coat);

    const head = new THREE.Group();
    head.name = "animal-head";
    head.position.set(
      0,
      shape.height + shape.neckY + shape.headRadius * 0.15,
      shape.length + shape.neckZ + shape.headRadius * 0.2,
    );
    group.add(head);
    const paintHead = (x: number, y: number, z: number, normalY: number): THREE.Color => {
      const color = normalY < -0.3
        ? bellyColor
        : shape.pattern === "stripe" && z > shape.headRadius + shape.muzzleZ * 0.4
          ? DARK_COAT
          : shape.pattern === "stripe" && Math.sin(z * 55 + y * 30) > 0.3
            ? DARK_COAT
            : coatColor;
      return shade(color, x, y, z);
    };
    const headGeometry = createLoftGeometry(
      [
        [-shape.headRadius, 0, 0.01],
        [-shape.headRadius * 0.55, 0, shape.headRadius * 0.8],
        [0, 0, shape.headRadius * 0.92, shape.headRadius * 0.88],
        [shape.headRadius * 0.7, -shape.headRadius * 0.12, shape.headRadius * 0.6, shape.headRadius * 0.58],
        [shape.headRadius * 0.7 + shape.muzzleZ * 0.7, -shape.headRadius * 0.28, shape.headRadius * 0.38, shape.headRadius * 0.34],
        [shape.headRadius * 0.75 + shape.muzzleZ, -shape.headRadius * 0.3, shape.headRadius * 0.26, shape.headRadius * 0.22],
        [shape.headRadius * 0.8 + shape.muzzleZ, -shape.headRadius * 0.3, 0.005],
      ],
      paintHead,
    );
    addMesh(head, "animal-head-shape", headGeometry, coat);
    addSphere(head, "animal-muzzle", dark, 0, -shape.headRadius * 0.2,
      shape.headRadius * 0.72 + shape.muzzleZ, shape.headRadius * 0.19,
      shape.headRadius * 0.14, shape.headRadius * 0.12);

    for (const side of [-1, 1]) {
      addSphere(head, `animal-eye-${side}`, faceDark,
        side * shape.headRadius * 0.73, shape.headRadius * 0.22,
        shape.headRadius * 0.42, shape.headRadius * 0.12,
        shape.headRadius * 0.11, shape.headRadius * 0.14);
      addSphere(head, `animal-eye-highlight-${side}`, eyeLight,
        side * shape.headRadius * 0.8, shape.headRadius * 0.27,
        shape.headRadius * 0.52, shape.headRadius * 0.03,
        shape.headRadius * 0.03, shape.headRadius * 0.03);
      const eyeAccent = getAnimalDetailMaterial(new THREE.Color(shape.coat).multiplyScalar(0.7));
        addSphere(head, `animal-eye-accent-${side}`, eyeAccent,
        side * shape.headRadius * 0.72, shape.headRadius * 0.36,
        shape.headRadius * 0.42, shape.headRadius * 0.17,
        shape.headRadius * 0.05, shape.headRadius * 0.19);

      if (speciesId === "lioness" || speciesId === "cheetah" ||
          speciesId === "lynx" || speciesId === "fox" || speciesId === "fennec") {
        for (let whisker = -1; whisker <= 1; whisker += 1) {
          const line = addCylinder(
            head,
            `animal-whisker-${side}-${whisker}`,
            pale,
            0.002,
            0.003,
            shape.headRadius * 1.3,
            side * shape.headRadius * 0.85,
            -shape.headRadius * 0.3 + whisker * shape.headRadius * 0.09,
            shape.headRadius * 0.7 + shape.muzzleZ * 0.8,
          );
          line.rotation.z = side * (1.57 + whisker * 0.2);
          line.rotation.y = side * 0.35;
        }
      }

      if (speciesId === "cheetah") {
        const tearMark = addCylinder(
          head,
          `animal-cheetah-tear-${side}`,
          dark,
          0.002,
          0.003,
          shape.headRadius * 0.6,
          side * shape.headRadius * 0.45,
          -shape.headRadius * 0.12,
          shape.headRadius * 0.82,
        );
        tearMark.rotation.z = side * 0.45;
      }

      if (speciesId === "wolf" || speciesId === "lynx" || speciesId === "fox") {
        const fur = getAnimalDetailMaterial(new THREE.Color(shape.coat).multiplyScalar(1.12));
            for (let tuftIndex = 0; tuftIndex < 4; tuftIndex += 1) {
          const tuft = addMesh(
            head,
            `animal-cheek-tuft-${side}-${tuftIndex}`,
            new THREE.ConeGeometry(shape.headRadius * 0.17, shape.headRadius * 0.75, 5),
            fur,
          );
          tuft.position.set(
            side * shape.headRadius * 0.75,
            -shape.headRadius * 0.25 - tuftIndex * shape.headRadius * 0.14,
            -shape.headRadius * 0.1 - tuftIndex * shape.headRadius * 0.1,
          );
          tuft.rotation.z = side * (1.9 + tuftIndex * 0.2);
          tuft.rotation.y = side * 0.5;
        }
      }

      const ear = new THREE.Group();
      ear.name = `animal-ear-pivot-${side}`;
      ear.position.set(side * shape.headRadius * 0.55, shape.headRadius * 0.65, -shape.headRadius * 0.15);
      ear.rotation.z = -side * 0.3;
      head.add(ear);
      const outerEar = addMesh(ear, `animal-ear-${side}`,
        new THREE.ConeGeometry(shape.earWidth, shape.earHeight, 8), coat);
      outerEar.position.y = shape.earHeight * 0.42;
      outerEar.scale.z = 0.45;
      const inner = addMesh(ear, `animal-ear-inner-${side}`,
        new THREE.ConeGeometry(shape.earWidth * 0.6, shape.earHeight * 0.7, 8), innerEar);
      inner.position.set(0, shape.earHeight * 0.36, shape.earWidth * 0.2);
      inner.scale.z = 0.3;

      if (speciesId === "gazelle") {
        const hornGeometry = createLoftGeometry(
          [[0, 0, 0.03], [0.25, 0.05, 0.022], [0.45, 0, 0.012], [0.52, -0.02, 0.002]],
          () => new THREE.Color("#2b2016"),
        );
        const horn = addMesh(head, `animal-horn-${side}`, hornGeometry, coat);
        horn.position.set(side * shape.headRadius * 0.3, shape.headRadius * 0.7, 0);
        horn.rotation.x = -1.85;
      }

      if (speciesId === "deer") {
        for (const [index, [y, z, rotation, length]] of [
          [0, [0.28, -0.06, 0.35, 0.55]],
          [1, [0.55, -0.1, 0.9, 0.35]],
          [2, [0.45, 0.06, -0.1, 0.28]],
          [3, [0.65, -0.14, -0.2, 0.3]],
        ] as const) {
          const antler = addCylinder(
            head,
            index === 0 ? `animal-antler-${side}` : `animal-antler-${side}-branch-${index}`,
            pale,
            0.01,
            0.028,
            length,
            side * (shape.headRadius * 0.3 + y * 0.38),
            shape.headRadius + y,
            z,
          );
          antler.rotation.z = -side * rotation;
          if (index === 0) {
            const tine = addCylinder(
              head,
              `animal-antler-tine-${side}`,
              pale,
              0.012,
              0.025,
              0.28,
              side * (shape.headRadius * 0.3 + y * 0.38 + 0.08),
              shape.headRadius + y + 0.13,
              z,
            );
            tine.rotation.z = -side * 0.7;
          }
        }
      }

      if (speciesId === "lynx") {
        const tuft = addMesh(head, `animal-ear-tuft-${side}`,
          new THREE.ConeGeometry(0.045, 0.2, 6), dark);
        tuft.position.set(side * shape.headRadius * 0.55, shape.headRadius * 0.65 + 0.2,
          -shape.headRadius * 0.15);
        tuft.rotation.z = -side * 0.2;
      }
    }

    for (const side of [-1, 1]) {
      for (const frontBack of [-1, 1]) {
        const hip = shape.height - shape.bodyRadius * 0.25;
        const pivot = new THREE.Group();
        pivot.name = `animal-leg-${side}-${frontBack}`;
        const sizeMultiplier = isHopper && frontBack < 0 ? 1.7 : 1;
        pivot.position.set(side * shape.bodyRadius * 0.62, hip, frontBack * shape.length * 0.72);
        group.add(pivot);
        const legLength = shape.legRadius;
        const legGeometry = createLoftGeometry(
          [
            [-legLength, 0, 0.01],
            [0, 0, legLength * 1.25 * sizeMultiplier, legLength * 1.8 * sizeMultiplier],
            [hip * 0.4, frontBack * hip * 0.03, legLength * 0.95 * sizeMultiplier, legLength * 1.2 * sizeMultiplier],
            [hip * 0.68, frontBack < 0 ? -hip * 0.13 : 0, legLength * 0.6, legLength * 0.7],
            [hip * 0.9, frontBack < 0 ? -hip * 0.04 : 0, legLength * 0.48],
            [hip * 0.96, hip * 0.04, legLength * 0.75, legLength * 1.1],
            [hip, hip * 0.06, 0.005],
          ],
          (x, y, z, normalY) => shade(
            z > hip * 0.9 && (speciesId === "gazelle" || speciesId === "deer" || speciesId === "zebra")
              ? DARK_COAT
              : shape.pattern === "stripe" && Math.sin(z * 36) > 0.2
                ? DARK_COAT
                : shape.pattern === "spot" && Math.sin(x * 90) * Math.sin(z * 40) > 0.45
                  ? DARK_COAT
                  : coatColor,
            x, y, z + normalY * 0.001,
          ),
        );
        const leg = addMesh(pivot, "animal-leg-mesh", legGeometry, coat);
        leg.rotation.x = Math.PI / 2;
        legPivots.push({ pivot, direction: side * frontBack });
      }
    }

    if (speciesId === "zebra") {
      const stripe = addSphere(group, "animal-stripe-1-0", dark,
        shape.bodyRadius * 0.9, shape.height, 0, 0.025, shape.bodyRadius * 0.75, 0.05);
      stripe.visible = true;
    }
    if (speciesId === "cheetah" || speciesId === "lynx") {
      const spot = addSphere(group, "animal-spot-1-0", dark,
        shape.bodyRadius * 0.93, shape.height + 0.02, 0.12, 0.02, 0.045, 0.045);
      spot.visible = true;
    }

    if (speciesId === "deer") {
      for (const side of [-1, 1]) {
        const tailPatch = addSphere(group, `animal-deer-rump-${side}`, pale,
          side * shape.bodyRadius * 0.7, shape.height, -shape.length * 0.9,
          0.045, shape.bodyRadius * 0.45, 0.06);
        tailPatch.visible = true;
      }
    }

    const tailGeometry = createLoftGeometry(
      [
        [0, 0, shape.tailRadius * 0.5],
        [shape.tailLength * 0.45, 0, shape.pattern === "tip" || speciesId === "wolf" ? shape.tailRadius : shape.tailRadius * 0.6],
        [shape.tailLength * 0.85, 0, speciesId === "lioness" ? shape.tailRadius * 0.5 : shape.tailRadius * 0.6],
        [shape.tailLength * 0.93, 0, speciesId === "lioness" ? shape.tailRadius * 1.7 : shape.tailRadius * 0.4],
        [shape.tailLength, 0, 0.003],
      ],
      (x, y, z) => shade(
        z > shape.tailLength * 0.82 && (shape.pattern === "tip" || speciesId === "lioness" || speciesId === "lynx")
          ? speciesId === "fox" || speciesId === "fennec" ? "#f4eee0" : DARK_COAT
          : coatColor,
        x, y, z,
      ),
    );
    const tail = addMesh(group, "animal-tail", tailGeometry, coat);
    tail.position.set(0, shape.height + shape.bodyRadius * 0.35, -shape.length - shape.bodyRadius * 0.35);
    tail.rotation.x = -Math.PI + (speciesId === "zebra" || speciesId === "lioness" ? -0.95 : -0.3);
    if (speciesId === "wolf") {
      addSphere(group, "animal-tail-tip", dark, 0, shape.height + shape.bodyRadius * 0.35,
        -shape.length - shape.bodyRadius * 1.35, shape.tailRadius * 0.7, shape.tailRadius * 0.7, shape.tailRadius * 0.35);
    }
    if (speciesId === "lynx") {
      addSphere(group, "animal-tail-tip", dark, 0, shape.height + shape.bodyRadius * 0.35,
        -shape.length - shape.bodyRadius * 1.25, shape.tailRadius * 0.7, shape.tailRadius * 0.7, shape.tailRadius * 0.4);
    }
  }

  mergeStaticAnimalGeometry(group, [...legPivots, ...wingPivots].map(({ pivot }) => pivot), geometries);

  return {
    group,
    updateAnimation(speed, deltaSeconds, isDashing, groundHeight) {
      animationTime += deltaSeconds;
      animationPhase += Math.max(0, speed) * deltaSeconds *
        (speciesId === "rabbit" || speciesId === "hare" || speciesId === "jerboa" ? 2.5 : 1.4);
      const gait = Math.min(0.8, Math.max(0, speed) / 10);
      for (const { pivot, direction } of legPivots) {
        pivot.rotation.x = Math.sin(animationPhase * 2) * direction * gait;
      }
      for (const { pivot, direction } of wingPivots) {
        pivot.rotation.z = isDashing
          ? -direction * 0.7
          : direction * Math.sin(animationTime * (1000 / 150)) * 0.45;
      }
      const hopHeight = speciesId === "hare" ? 0.3 : speciesId === "jerboa" ? 0.42 : 0.35;
      group.position.y = groundHeight +
        ((speciesId === "rabbit" || speciesId === "hare" || speciesId === "jerboa") && speed > 1
          ? Math.abs(Math.sin(animationPhase)) * hopHeight
          : 0);
    },
    dispose() {
      for (const geometry of geometries) geometry.dispose();
    },
  };
}
