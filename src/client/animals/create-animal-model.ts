import * as THREE from "three";
import type { AnimalSpeciesId } from "@/core/types/animal";

interface AnimalModelShape {
  readonly color: number;
  readonly height: number;
  readonly width: number;
  readonly length: number;
  readonly legLength: number;
  readonly kind: "quadruped" | "bird";
}

const MODEL_SHAPES: Readonly<Partial<Record<AnimalSpeciesId, AnimalModelShape>>> = {
  lioness: { color: 0xc99a52, height: 0.9, width: 0.42, length: 0.95, legLength: 0.85, kind: "quadruped" },
  cheetah: { color: 0xdfae4a, height: 0.85, width: 0.32, length: 0.85, legLength: 0.85, kind: "quadruped" },
  gazelle: { color: 0xb9763b, height: 0.95, width: 0.3, length: 0.7, legLength: 0.95, kind: "quadruped" },
  zebra: { color: 0xeeeae0, height: 1.05, width: 0.4, length: 0.85, legLength: 1, kind: "quadruped" },
  falcon: { color: 0x4b4f58, height: 0, width: 0.22, length: 0.55, legLength: 0, kind: "bird" },
  fox: { color: 0xc4571d, height: 0.55, width: 0.25, length: 0.6, legLength: 0.5, kind: "quadruped" },
  rabbit: { color: 0x8d7b66, height: 0.3, width: 0.22, length: 0.34, legLength: 0.2, kind: "quadruped" },
  wolf: { color: 0x6d706b, height: 0.72, width: 0.34, length: 0.82, legLength: 0.68, kind: "quadruped" },
  lynx: { color: 0x9a8b70, height: 0.62, width: 0.32, length: 0.65, legLength: 0.56, kind: "quadruped" },
  deer: { color: 0x9a7652, height: 0.95, width: 0.3, length: 0.75, legLength: 0.95, kind: "quadruped" },
  hare: { color: 0x8c8272, height: 0.28, width: 0.2, length: 0.38, legLength: 0.22, kind: "quadruped" },
  fennec: { color: 0xd7b47a, height: 0.48, width: 0.25, length: 0.58, legLength: 0.48, kind: "quadruped" },
  "golden-eagle": { color: 0x76583a, height: 0, width: 0.28, length: 0.72, legLength: 0, kind: "bird" },
  jerboa: { color: 0xc49b68, height: 0.34, width: 0.17, length: 0.32, legLength: 0.34, kind: "quadruped" },
};

const BELLY_COLOR = 0xead9b5;
const DARK_COLOR = 0x30271e;
const PAW_COLOR = 0x221a12;

export interface AnimalModel {
  readonly group: THREE.Group;
  updateAnimation(
    speed: number,
    deltaSeconds: number,
    isDashing: boolean,
    groundHeight: number,
  ): void;
  dispose(): void;
}

export function createAnimalModel(speciesId: AnimalSpeciesId): AnimalModel {
  const shape = MODEL_SHAPES[speciesId];
  if (shape === undefined) {
    throw new Error(`No 3D model is defined for "${speciesId}".`);
  }

  const group = new THREE.Group();
  group.name = `animal-model-${speciesId}`;
  const coat = new THREE.MeshStandardMaterial({ color: shape.color, roughness: 0.9 });
  const bellyColor = speciesId === "falcon" ? 0xd9d2c0 : speciesId === "zebra" ? shape.color : BELLY_COLOR;
  const belly = new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: DARK_COLOR, roughness: 1 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 1 });
  const paw = new THREE.MeshStandardMaterial({
    color: speciesId === "gazelle" || speciesId === "zebra" || speciesId === "deer" ? PAW_COLOR : shape.color,
    roughness: 1,
  });
  const materials: THREE.Material[] = [coat, belly, dark, black, paw];
  const legPivots: Array<{ pivot: THREE.Group; direction: number }> = [];
  const wingPivots: Array<{ pivot: THREE.Group; direction: number }> = [];
  let animationPhase = 0;
  let animationTime = 0;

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
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addLimb = (
    parent: THREE.Object3D,
    material: THREE.Material,
    topRadius: number,
    bottomRadius: number,
    length: number,
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(topRadius, bottomRadius, length, 10),
      material,
    );
    mesh.position.y = -length / 2;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  addSphere(group, "animal-body-front", coat, 0, shape.height, shape.length * 0.35,
    shape.width, shape.width * 1.08, shape.length * 0.65);
  addSphere(group, "animal-body-back", coat, 0, shape.height, -shape.length * 0.45,
    shape.width * 0.92, shape.width, shape.length * 0.55);
  addSphere(group, "animal-belly", belly, 0, shape.height - shape.width * 0.3, 0,
    shape.width * 0.82, shape.width * 0.7, shape.length * 0.85);

  const head = new THREE.Group();
  head.name = "animal-head";
  head.position.set(
    0,
    shape.height + shape.width * (speciesId === "gazelle" || speciesId === "zebra" ? 1.6 : 0.85),
    shape.length * 1.05,
  );
  group.add(head);

  if (shape.kind !== "bird") {
    const neck = addLimb(
      group, coat, shape.width * 0.38, shape.width * 0.62,
      head.position.y - shape.height + 0.1,
    );
    neck.name = "animal-neck";
    neck.position.set(0, (head.position.y + shape.height) / 2, shape.length * 0.85);
    neck.rotation.x = 0.55;
  }

  addSphere(head, "animal-head-shape", coat, 0, 0, 0,
    shape.width * 0.6, shape.width * 0.6, shape.width * 0.68);
  addSphere(head, "animal-muzzle", belly, 0, -shape.width * 0.18, shape.width * 0.55,
    shape.width * 0.3, shape.width * 0.25,
    shape.width * (speciesId === "gazelle" || speciesId === "zebra" || speciesId === "fox" ? 0.7 : 0.4));

  for (const side of [-1, 1]) {
    addSphere(head, `animal-eye-${side}`, black, side * shape.width * 0.33,
      shape.width * 0.15, shape.width * 0.55, shape.width * 0.09,
      shape.width * 0.09, shape.width * 0.09);

    if (shape.kind !== "bird") {
      const earHeight = speciesId === "rabbit" ? 0.42
        : speciesId === "hare" ? 0.38
          : speciesId === "fennec" ? 0.48
            : speciesId === "jerboa" ? 0.34
              : speciesId === "fox" ? 0.24
                : speciesId === "gazelle" || speciesId === "zebra" ? 0.22 : 0.13;
      const ear = new THREE.Mesh(
        new THREE.ConeGeometry(shape.width * 0.2, earHeight, 8),
        coat,
      );
      ear.name = `animal-ear-${side}`;
      ear.position.set(side * shape.width * 0.36, shape.width * 0.5 + earHeight / 2, -shape.width * 0.1);
      ear.rotation.z = -side * 0.25;
      ear.castShadow = true;
      head.add(ear);
    }

    if (speciesId === "gazelle") {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.045, 0.65, 8), dark);
      horn.name = `animal-horn-${side}`;
      horn.position.set(side * 0.08, 0.55, -0.15);
      horn.rotation.x = -0.45;
      head.add(horn);
    }

    if (speciesId === "deer") {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.58, 7), dark);
      antler.name = `animal-antler-${side}`;
      antler.position.set(side * 0.14, 0.42, -0.08);
      antler.rotation.z = -side * 0.16;
      head.add(antler);
      const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.025, 0.28, 6), dark);
      tine.name = `animal-antler-tine-${side}`;
      tine.position.set(side * 0.22, 0.63, -0.08);
      tine.rotation.z = -side * 0.7;
      head.add(tine);
    }

    if (speciesId === "lynx") {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 6), dark);
      tuft.name = `animal-ear-tuft-${side}`;
      tuft.position.set(side * shape.width * 0.36, shape.width * 0.5 + 0.2, -shape.width * 0.1);
      tuft.rotation.z = -side * 0.2;
      head.add(tuft);
    }

    if (shape.kind === "bird") {
      const wing = new THREE.Group();
      wing.name = `animal-wing-${side}`;
      wing.position.set(side * 0.15, 0.05, 0);
      group.add(wing);
      addSphere(wing, "animal-wing-feathers", coat, side * 0.55, 0, 0, 0.65, 0.035, 0.26);
      addSphere(wing, "animal-wing-tip", dark, side * 1.15, 0, -0.08, 0.5, 0.02, 0.14);
      wingPivots.push({ pivot: wing, direction: side });
    } else {
      for (const frontBack of [-1, 1]) {
        const leg = new THREE.Group();
        leg.name = `animal-leg-${side}-${frontBack}`;
        leg.position.set(
          side * shape.width * 0.62,
          shape.height - shape.width * 0.2,
          frontBack * shape.length * 0.6,
        );
        group.add(leg);
        const limbLength = speciesId === "jerboa"
          ? shape.legLength * (frontBack === -1 ? 1.35 : 0.55)
          : shape.legLength;
        addLimb(leg, coat, shape.width * 0.34, shape.width * 0.14, limbLength + shape.width * 0.1);
        addSphere(leg, "animal-paw", paw, 0, -limbLength, 0.04,
          shape.width * 0.2, shape.width * 0.13, shape.width * 0.27);
        legPivots.push({ pivot: leg, direction: side * frontBack });
      }
    }

    if (speciesId === "zebra") {
      for (let stripe = -3; stripe < 4; stripe += 1) {
        addSphere(group, `animal-stripe-${side}-${stripe}`, dark,
          side * shape.width * 0.9 * Math.sqrt(1 - stripe * stripe / 16),
          shape.height, stripe * shape.length * 0.24,
          0.04, shape.width * 0.75, 0.05);
      }
    }

    if (speciesId === "cheetah") {
      for (let spot = 0; spot < 14; spot += 1) {
        addSphere(group, `animal-spot-${side}-${spot}`, dark,
          side * shape.width * 0.93,
          shape.height + Math.sin(spot * 2.6) * shape.width * 0.45,
          (spot / 14 - 0.5) * shape.length * 1.6,
          0.02, 0.045, 0.045);
      }
    }
  }

  if (shape.kind === "bird") {
    addSphere(head, "animal-beak", new THREE.MeshStandardMaterial({ color: 0xd9a521 }), 0, -0.02, 0.19,
      0.05, 0.05, 0.09);
    addSphere(group, "animal-tail-feathers", coat, 0, 0, -0.7, 0.2, 0.03, 0.3);
  } else if (speciesId === "wolf") {
    addSphere(group, "animal-tail", coat, 0, shape.height + 0.08, -shape.length * 1.2,
      0.18, 0.2, 0.42);
    addSphere(group, "animal-tail-tip", dark, 0, shape.height + 0.08, -shape.length * 1.55,
      0.13, 0.14, 0.16);
  } else if (speciesId === "lynx") {
    addSphere(group, "animal-tail", coat, 0, shape.height + 0.02, -shape.length * 1.05,
      0.12, 0.12, 0.2);
    addSphere(group, "animal-tail-tip", dark, 0, shape.height + 0.02, -shape.length * 1.22,
      0.1, 0.1, 0.09);
  } else if (speciesId === "hare" || speciesId === "rabbit") {
    addSphere(group, "animal-tail", belly, 0, shape.height + 0.08, -shape.length,
      0.1, 0.1, 0.1);
  } else {
    const tail = addLimb(group, coat, shape.width * 0.13,
      shape.width * (speciesId === "fox" ? 0.45 : 0.1), shape.length * 1.1);
    tail.name = "animal-tail";
    tail.position.set(0, shape.height - 0.05, -shape.length * 1.3);
    tail.rotation.x = 1.15;
  }

  const beakMaterial = head.getObjectByName("animal-beak");
  if (beakMaterial instanceof THREE.Mesh) materials.push(beakMaterial.material as THREE.Material);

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
      group.position.y = groundHeight +
        ((speciesId === "rabbit" || speciesId === "hare" || speciesId === "jerboa") && speed > 1
          ? Math.abs(Math.sin(animationPhase)) *
            (speciesId === "hare" ? 0.3 : speciesId === "jerboa" ? 0.42 : 0.35)
          : 0);
    },
    dispose() {
      const geometries = new Set<THREE.BufferGeometry>();
      const usedMaterials = new Set<THREE.Material>(materials);
      group.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          const objectMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const material of objectMaterials) usedMaterials.add(material);
        }
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of usedMaterials) material.dispose();
    },
  };
}
