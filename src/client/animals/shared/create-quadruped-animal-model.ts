import * as THREE from "three";
import { getAnimalDetailMaterial } from "./animal-materials";
import { mergeStaticAnimalGeometry } from "./merge-static-animal-geometry";
import { createLoftGeometry } from "./geometry/create-loft-geometry";
import { DARK_COAT, shade, type AnimalModelBuildContext } from "./create-animal-model-context";
import type { AnimalHeadDetailsBuilder } from "./animal-head-details-context";
import type { QuadrupedShape } from "./animal-shape";

/** Build quadruped anatomy, species details, and independently animated pivots. */
export function buildQuadrupedAnimalModel(
  context: AnimalModelBuildContext,
  quadrupedShape: QuadrupedShape,
  buildHeadDetails?: AnimalHeadDetailsBuilder,
): void {
  const {
    group, geometries, headPivots, legPivots, coat, dark, faceDark, innerEar, pale, eyeLight,
    addMesh, addSphere, addCylinder,
  } = context;

    const shape = quadrupedShape;
    const isHopper = shape.locomotion === "bound";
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

      const ear = new THREE.Group();
      ear.name = `animal-ear-pivot-${side}`;
      ear.position.set(
        side * shape.headRadius * 0.55,
        shape.headRadius * 0.65,
        -shape.headRadius * 0.15,
      );
      ear.rotation.z = -side * 0.3;
      head.add(ear);
      const outerEar = addMesh(
        ear,
        `animal-ear-${side}`,
        new THREE.ConeGeometry(shape.earWidth, shape.earHeight, 8),
        coat,
      );
      outerEar.position.y = shape.earHeight * 0.42;
      outerEar.scale.z = 0.45;
      const inner = addMesh(
        ear,
        `animal-ear-inner-${side}`,
        new THREE.ConeGeometry(shape.earWidth * 0.6, shape.earHeight * 0.7, 8),
        innerEar,
      );
      inner.position.set(0, shape.earHeight * 0.36, shape.earWidth * 0.2);
      inner.scale.z = 0.3;
    }

    buildHeadDetails?.(head, {
      shape,
      dark,
      pale,
      coat,
      addCylinder,
      addMesh,
      addSphere,
      getDetailMaterial: (color) => getAnimalDetailMaterial(color),
      createLoftGeometry,
    });

    mergeStaticAnimalGeometry(head, [], geometries);
    headPivots.push(head);

    for (const side of [-1, 1]) {
      for (const frontBack of [-1, 1]) {
        const hip = shape.height - shape.bodyRadius * 0.25;
        const pivot = new THREE.Group();
        pivot.name = `animal-leg-${side}-${frontBack}`;
        const sizeMultiplier = isHopper && frontBack < 0 ? (shape.rearLegScale ?? 1.7) : 1;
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
            z > hip * 0.9 && shape.darkSocks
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

    if (shape.bodyAccent === "stripe") {
      const stripe = addSphere(group, "animal-stripe-1-0", dark,
        shape.bodyRadius * 0.9, shape.height, 0, 0.025, shape.bodyRadius * 0.75, 0.05);
      stripe.visible = true;
    }
    if (shape.bodyAccent === "spot") {
      const spot = addSphere(group, "animal-spot-1-0", dark,
        shape.bodyRadius * 0.93, shape.height + 0.02, 0.12, 0.02, 0.045, 0.045);
      spot.visible = true;
    }

    if (shape.rumpPatches) {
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
        [shape.tailLength * 0.45, 0, shape.pattern === "tip" || shape.tailTipColor ? shape.tailRadius : shape.tailRadius * (shape.tailMidRadiusScale ?? 0.6)],
        [shape.tailLength * 0.85, 0, shape.tailRadius * (shape.tailUpperRadiusScale ?? 0.6)],
        [shape.tailLength * 0.93, 0, shape.tailRadius * (shape.tailTipRadiusScale ?? 0.4)],
        [shape.tailLength, 0, 0.003],
      ],
      (x, y, z) => shade(
        z > shape.tailLength * 0.82 && (shape.pattern === "tip" || shape.tailTipColor)
          ? shape.tailTipColor ?? DARK_COAT
          : coatColor,
        x, y, z,
      ),
    );
    const tail = addMesh(group, "animal-tail", tailGeometry, coat);
    tail.position.set(0, shape.height + shape.bodyRadius * 0.35, -shape.length - shape.bodyRadius * 0.35);
    tail.rotation.x = -Math.PI + (shape.tailRotationOffset ?? -0.3);
    if (shape.tailTipMeshRadiusScale !== undefined && shape.tailTipOffsetScale !== undefined) {
      addSphere(
        group,
        "animal-tail-tip",
        getAnimalDetailMaterial(shape.tailTipColor ?? DARK_COAT),
        0,
        shape.height + shape.bodyRadius * 0.35,
        -shape.length - shape.bodyRadius * shape.tailTipOffsetScale,
        shape.tailRadius * shape.tailTipMeshRadiusScale,
        shape.tailRadius * shape.tailTipMeshRadiusScale,
        shape.tailRadius * (shape.tailTipDepthScale ?? 0.4),
      );
    }
  
}
