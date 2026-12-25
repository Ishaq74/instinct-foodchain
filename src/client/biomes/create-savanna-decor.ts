import * as THREE from "three";
import { savannaPresentation, type SavannaPresentation } from "@/client/biomes/savanna-presentation";

export type RandomSource = () => number;

/**
 * Builds the savanna's large-scale decorative instances.
 * Randomness is injected because these objects are presentation-only and
 * should not consume the gameplay simulation's random stream.
 */
export function createSavannaDecor(
  presentation: SavannaPresentation = savannaPresentation,
  random: RandomSource = Math.random,
  windTime: { value: number } = { value: 0 },
): THREE.Group {
  const group = new THREE.Group();
  group.name = "savanna-decor";

  const scatter = (
    name: string,
    geometry: THREE.BufferGeometry,
    color: number,
    count: number,
    place: (transform: THREE.Object3D, index: number) => void,
    material?: THREE.Material,
  ): void => {
    const mesh = new THREE.InstancedMesh(
      geometry,
      material ?? new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }),
      count,
    );
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    const transform = new THREE.Object3D();

    for (let index = 0; index < count; index += 1) {
      transform.position.set(0, 0, 0);
      transform.rotation.set(0, 0, 0);
      transform.scale.set(1, 1, 1);
      place(transform, index);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  };

  const placeAroundCenter = (
    transform: THREE.Object3D,
    spreadRadius: number,
    innerRadius: number,
  ): void => {
    const angle = random() * Math.PI * 2;
    const radius = innerRadius + Math.sqrt(random()) * spreadRadius;
    transform.position.set(
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius,
    );
    transform.rotation.y = random() * Math.PI * 2;
  };

  const rocks = presentation.decor.rocks;
  scatter(
    "savanna-rock-instances",
    new THREE.DodecahedronGeometry(1),
    rocks.color,
    rocks.count,
    (transform) => {
      placeAroundCenter(transform, rocks.spreadRadius, rocks.innerRadius);
      const scale =
        rocks.minimumScale +
        random() * (rocks.maximumScale - rocks.minimumScale);
      transform.scale.set(scale, scale * rocks.verticalScale, scale);
    },
  );

  const grass = presentation.decor.grassTufts;
  const bladeGeometry = new THREE.ConeGeometry(0.07, 1, 3, 1, true);
  bladeGeometry.translate(0, 0.5, 0);
  const grassMaterial = new THREE.MeshLambertMaterial({
    color: grass.color,
    side: THREE.DoubleSide,
  });
  grassMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTime;
    shader.vertexShader = `uniform float uWindTime;\\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
transformed.x += sin(
  uWindTime +
  instanceMatrix[3][0] * 0.3 +
  instanceMatrix[3][2] * 0.2
) * 0.22 * position.y * position.y;`,
    )}`;
  };
  let clumpX = 0;
  let clumpZ = 0;
  scatter(
    "savanna-grass-tuft-instances",
    bladeGeometry,
    grass.color,
    grass.count,
    (transform, index) => {
      if (index % grass.clumpSize === 0) {
        placeAroundCenter(transform, grass.spreadRadius, 9);
        clumpX = transform.position.x;
        clumpZ = transform.position.z;
      }
      transform.position.set(clumpX, 0, clumpZ);
      transform.rotation.set(
        (random() * 2 - 1) * grass.lean,
        random() * Math.PI * 2,
        (random() * 2 - 1) * grass.lean,
      );
      const height = grass.height * (0.6 + random() * 0.6);
      transform.scale.set(grass.width, height, grass.width * 0.3);
    },
    grassMaterial,
  );

  const acacias = presentation.decor.acacias;
  scatter(
    "savanna-acacia-instances",
    new THREE.ConeGeometry(1, 2.6, 7),
    acacias.color,
    acacias.count,
    (transform) => {
      placeAroundCenter(transform, acacias.spreadRadius, 9);
      transform.position.y = 1;
      const scale =
        acacias.minimumScale +
        random() * (acacias.maximumScale - acacias.minimumScale);
      transform.scale.setScalar(scale);
    },
  );

  const distant = presentation.decor.distantRocks;
  scatter(
    "savanna-distant-rock-instances",
    new THREE.DodecahedronGeometry(1, 1),
    distant.color,
    distant.count,
    (transform, index) => {
      const angle = Math.floor(index / 6) * 2.1;
      transform.position.set(
        Math.cos(angle) * distant.ringRadius +
          (random() * 2 - 1) * distant.ringJitter,
        distant.minimumHeight +
          random() * (distant.maximumHeight - distant.minimumHeight),
        Math.sin(angle) * distant.ringRadius +
          (random() * 2 - 1) * distant.ringJitter,
      );
      transform.scale.set(
        distant.minimumScale.x +
          random() * (distant.maximumScale.x - distant.minimumScale.x),
        distant.minimumScale.y +
          random() * (distant.maximumScale.y - distant.minimumScale.y),
        distant.minimumScale.z +
          random() * (distant.maximumScale.z - distant.minimumScale.z),
      );
    },
  );

  return group;
}
