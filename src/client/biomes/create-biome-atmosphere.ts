import * as THREE from "three";

export interface BiomeAtmosphereConfig {
  readonly count: number;
  readonly color: number;
  readonly size: number;
  readonly opacity: number;
  readonly horizontalRange: number;
  readonly height: number;
  readonly driftSpeed: number;
  readonly fallSpeed: number;
}

export type BiomeAtmosphereRandom = () => number;

/** Creates lightweight, presentation-only particles around the player. */
export function createBiomeAtmosphere(
  biome: "prairie" | "forest" | "desert",
  config: BiomeAtmosphereConfig,
  random: BiomeAtmosphereRandom = Math.random,
): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const positions = new Float32Array(config.count * 3);
  for (let index = 0; index < config.count; index += 1) {
    const offset = index * 3;
    positions[offset] = (random() * 2 - 1) * config.horizontalRange;
    positions[offset + 1] = random() * config.height;
    positions[offset + 2] = (random() * 2 - 1) * config.horizontalRange;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: config.color,
    size: config.size,
    transparent: true,
    opacity: config.opacity,
    depthWrite: false,
  });
  const particles = new THREE.Points(geometry, material);
  particles.name = `${biome}-atmosphere-particles`;
  particles.frustumCulled = false;
  return particles;
}

/** Advances particles independently of the fixed-step gameplay simulation. */
export function updateBiomeAtmosphere(
  particles: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>,
  config: BiomeAtmosphereConfig,
  elapsedSeconds: number,
  timestampMilliseconds: number,
  playerPosition: Readonly<{ x: number; z: number }>,
): void {
  const positions = particles.geometry.getAttribute("position");
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index) + config.driftSpeed * elapsedSeconds;
    const fall = config.fallSpeed -
      Math.sin(timestampMilliseconds / 900 + index) * config.fallSpeed * 0.35;
    let y = positions.getY(index) - fall * elapsedSeconds;
    positions.setX(
      index,
      x > config.horizontalRange ? x - config.horizontalRange * 2 : x,
    );
    if (y < 0) y = config.height;
    positions.setY(index, y);
  }
  positions.needsUpdate = true;
  particles.position.set(playerPosition.x, 0, playerPosition.z);
}
