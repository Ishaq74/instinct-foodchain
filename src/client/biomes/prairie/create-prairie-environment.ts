import * as THREE from "three";
import { prairiePilotScenario } from "@/client/biomes/prairie/prairie-pilot";
import type { PilotScenario } from "@/client/biomes/pilot-scenario";
import { prairiePresentation, type PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";

export type PrairieRandomSource = () => number;

/**
 * Builds the prairie scene from independent gameplay and presentation data.
 * The injected random source affects decoration only, never Core simulation.
 */
export function createPrairieEnvironment(
  scenario: PilotScenario = prairiePilotScenario,
  presentation: PrairiePresentation = prairiePresentation,
  random: PrairieRandomSource = Math.random,
  windTime: { readonly value: number } = { value: 0 },
): THREE.Scene {
  if (scenario.biome !== "prairie") {
    throw new Error('The prairie environment requires a "prairie" scenario.');
  }

  const scene = new THREE.Scene();
  scene.name = "prairie-scene";
  scene.background = new THREE.Color(presentation.scene.backgroundColor);
  scene.fog = new THREE.Fog(
    presentation.scene.fogColor,
    presentation.scene.fogNear,
    presentation.scene.fogFar,
  );

  const hemisphere = new THREE.HemisphereLight(
    presentation.lighting.hemisphereSky,
    presentation.lighting.hemisphereGround,
    presentation.lighting.hemisphereIntensity,
  );
  hemisphere.name = "prairie-hemisphere-light";
  scene.add(hemisphere);

  const sunlight = new THREE.DirectionalLight(
    presentation.lighting.sunColor,
    presentation.lighting.sunIntensity,
  );
  sunlight.name = "prairie-sunlight";
  sunlight.position.set(
    presentation.lighting.sunPosition.x,
    presentation.lighting.sunPosition.y,
    presentation.lighting.sunPosition.z,
  );
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(1024, 1024);
  scene.add(sunlight);

  const skyGeometry = new THREE.SphereGeometry(350, 24, 16);
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizonColor: { value: new THREE.Color(presentation.scene.horizonColor) },
      zenithColor: { value: new THREE.Color(presentation.scene.zenithColor) },
    },
    vertexShader: `
      varying vec3 vPosition;
      void main() {
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizonColor;
      uniform vec3 zenithColor;
      varying vec3 vPosition;
      void main() {
        float height = smoothstep(-0.08, 0.62, normalize(vPosition).y);
        gl_FragColor = vec4(mix(horizonColor, zenithColor, height), 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeometry, skyMaterial);
  sky.name = "prairie-sky";
  sky.frustumCulled = false;
  scene.add(sky);

  const groundGeometry = new THREE.PlaneGeometry(
    presentation.ground.size,
    presentation.ground.size,
    presentation.ground.segments,
    presentation.ground.segments,
  );
  const groundPositions = groundGeometry.getAttribute("position");
  const colors = new Float32Array(groundPositions.count * 3);
  const baseColor = new THREE.Color(presentation.ground.color);
  const tint = new THREE.Color();

  for (let index = 0; index < groundPositions.count; index += 1) {
    const x = groundPositions.getX(index);
    const z = groundPositions.getY(index);
    const variation =
      0.85 +
      0.12 * Math.sin(x * 0.13) * Math.cos(z * 0.11) +
      random() * 0.12;
    tint.copy(baseColor).multiplyScalar(variation);
    colors[index * 3] = tint.r;
    colors[index * 3 + 1] = tint.g;
    colors[index * 3 + 2] = tint.b;
  }
  groundGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 1,
  });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.name = "prairie-ground";
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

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
  const bladeGeometry = new THREE.ConeGeometry(0.07, 1, 3, 1, true);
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
  let clumpX = 0;
  let clumpZ = 0;
  for (let index = 0; index < grass.count; index += 1) {
    if (index % grass.clumpSize === 0) {
      const angle = random() * Math.PI * 2;
      const radius = 9 + Math.sqrt(random()) * grass.spreadRadius;
      clumpX = Math.cos(angle) * radius;
      clumpZ = Math.sin(angle) * radius;
    }
    transform.position.set(clumpX, 0, clumpZ);
    transform.rotation.set(
      (random() * 2 - 1) * 0.5,
      random() * Math.PI * 2,
      (random() * 2 - 1) * 0.5,
    );
    const height = grass.height * (0.6 + random() * 0.6);
    transform.scale.set(grass.width, height, grass.width * 0.3);
    transform.updateMatrix();
    grassInstances.setMatrixAt(index, transform.matrix);
  }
  grassInstances.instanceMatrix.needsUpdate = true;
  scene.add(grassInstances);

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

  const concealment = new THREE.Group();
  concealment.name = "prairie-concealment";
  const concealmentMaterial = new THREE.MeshStandardMaterial({
    color: 0x9ccc5a,
    roughness: 1,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  for (const [zoneIndex, zone] of scenario.concealmentZones.entries()) {
    const patch = new THREE.Mesh(
      new THREE.CircleGeometry(zone.radius, 32),
      concealmentMaterial,
    );
    patch.name = `prairie-concealment-patch-${zoneIndex}`;
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(zone.x, 0.025, zone.z);
    concealment.add(patch);
  }
  scene.add(concealment);

  const refuge = new THREE.Group();
  refuge.name = "prairie-refuge";
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.18, 8, 48),
    new THREE.MeshStandardMaterial({
      color: presentation.refuge.ringColor,
      emissive: 0x445020,
      roughness: 0.55,
    }),
  );
  ring.name = "prairie-refuge-ring";
  ring.rotation.x = Math.PI / 2;
  ring.position.set(scenario.refuge.x, 0.25, scenario.refuge.z);
  refuge.add(ring);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 9, 12),
    new THREE.MeshBasicMaterial({
      color: presentation.refuge.beaconColor,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  beacon.name = "prairie-refuge-beacon";
  beacon.position.set(scenario.refuge.x, 4.5, scenario.refuge.z);
  refuge.add(beacon);
  scene.add(refuge);

  return scene;
}
