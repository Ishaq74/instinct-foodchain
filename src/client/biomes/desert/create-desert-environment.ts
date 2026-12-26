import * as THREE from "three";
import { desertPilotScenario } from "@/client/biomes/desert/desert-pilot";
import type { PilotScenario } from "@/client/biomes/pilot-scenario";
import {
  desertPresentation,
  type DesertPresentation,
} from "@/client/biomes/desert/desert-presentation";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";

export type DesertRandomSource = () => number;

/**
 * A local visual-only random stream. It keeps decoration generation from
 * consuming Math.random values used by the match simulation.
 */
function createDesertVisualRandom(seed = 0xD35E47): DesertRandomSource {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4_294_967_296;
  };
}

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
export function createDesertEnvironment(
  scenario: PilotScenario = desertPilotScenario,
  presentation: DesertPresentation = desertPresentation,
  random: DesertRandomSource = createDesertVisualRandom(),
  windTime: { readonly value: number } = { value: 0 },
): THREE.Scene {
  if (scenario.biome !== "desert") {
    throw new Error('The desert environment requires a "desert" scenario.');
  }

  const scene = new THREE.Scene();
  scene.name = "desert-scene";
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
  hemisphere.name = "desert-hemisphere-light";
  scene.add(hemisphere);

  const sunlight = new THREE.DirectionalLight(
    presentation.lighting.sunColor,
    presentation.lighting.sunIntensity,
  );
  sunlight.name = "desert-sunlight";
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
  sky.name = "desert-sky";
  sky.frustumCulled = false;
  scene.add(sky);

  const groundGeometry = new THREE.PlaneGeometry(
    presentation.ground.size,
    presentation.ground.size,
    presentation.ground.segments,
    presentation.ground.segments,
  );
  const positions = groundGeometry.getAttribute("position");
  const colors = new Float32Array(positions.count * 3);
  const baseColor = new THREE.Color(presentation.ground.color);
  const palette = presentation.dunes.colors.map((color) => new THREE.Color(color));
  const color = new THREE.Color();

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const z = positions.getY(index);
    const wave = Math.sin(x * presentation.dunes.frequency) *
      Math.cos(z * presentation.dunes.frequency * 0.8);
    positions.setZ(index, wave * presentation.dunes.amplitude);
    const shade = Math.min(
      palette.length - 1,
      Math.floor((wave + 1) * 0.5 * palette.length),
    );
    color.copy(palette[shade] ?? baseColor);
    const variation = 0.94 + random() * 0.1;
    color.multiplyScalar(variation);
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }
  positions.needsUpdate = true;
  groundGeometry.computeVertexNormals();
  groundGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const ground = new THREE.Mesh(
    groundGeometry,
    new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1 }),
  );
  ground.name = "desert-ground";
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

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
  concealment.name = "desert-concealment";
  for (const [index, zone] of scenario.concealmentZones.entries()) {
    const patch = new THREE.Group();
    patch.name = `desert-concealment-zone-${index}`;
    for (let shrub = 0; shrub < 5; shrub += 1) {
      const angle = (shrub / 5) * Math.PI * 2;
      const bush = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.8, 1),
        new THREE.MeshStandardMaterial({
          color: presentation.scrub.colors[shrub % presentation.scrub.colors.length],
          roughness: 1,
        }),
      );
      bush.position.set(
        zone.x + Math.cos(angle) * zone.radius * 0.5,
        0.45,
        zone.z + Math.sin(angle) * zone.radius * 0.5,
      );
      bush.scale.set(1.6, 0.8, 1.3);
      bush.castShadow = true;
      patch.add(bush);
    }
    concealment.add(patch);
  }
  scene.add(concealment);

  const refugeRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.22, 10, 48),
    new THREE.MeshStandardMaterial({
      color: presentation.refuge.ringColor,
      emissive: presentation.refuge.ringColor,
      emissiveIntensity: 0.5,
    }),
  );
  refugeRing.name = "desert-refuge-ring";
  refugeRing.rotation.x = Math.PI / 2;
  refugeRing.position.set(scenario.refuge.x, 0.2, scenario.refuge.z);
  scene.add(refugeRing);

  const refugeBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.5, 5, 12),
    new THREE.MeshBasicMaterial({
      color: presentation.refuge.beaconColor,
      transparent: true,
      opacity: 0.38,
    }),
  );
  refugeBeacon.name = "desert-refuge-beacon";
  refugeBeacon.position.set(scenario.refuge.x, 2.5, scenario.refuge.z);
  scene.add(refugeBeacon);

  return scene;
}
