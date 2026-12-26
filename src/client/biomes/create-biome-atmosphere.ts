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
  readonly fallVariation?: number;
}

export type BiomeAtmosphereRandom = () => number;

function createVisualRandom(seed: number): BiomeAtmosphereRandom {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4_294_967_296;
  };
}

/** Creates lightweight, presentation-only particles around the player. */
export function createBiomeAtmosphere(
  biome: "savanna" | "prairie" | "forest" | "desert",
  config: BiomeAtmosphereConfig,
  random?: BiomeAtmosphereRandom,
): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const visualRandom = random ?? createVisualRandom(
    biome === "savanna" ? 0x51a77a : biome === "prairie" ? 0x91a11e : biome === "forest" ? 0xf04757 : 0xd35e47,
  );
  const positions = new Float32Array(config.count * 3);
  for (let index = 0; index < config.count; index += 1) {
    const offset = index * 3;
    positions[offset] = (visualRandom() * 2 - 1) * config.horizontalRange;
    positions[offset + 1] = visualRandom() * config.height;
    positions[offset + 2] = (visualRandom() * 2 - 1) * config.horizontalRange;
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
      Math.sin(timestampMilliseconds / 900 + index) * (config.fallVariation ?? config.fallSpeed * 0.35);
    let y = positions.getY(index) - fall * elapsedSeconds;
    positions.setX(
      index,
      x > config.horizontalRange ? x - config.horizontalRange * 2 : x,
    );
    if (y < 0) y = config.height;
    else if (y > config.height) y = 0;
    positions.setY(index, y);
  }
  positions.needsUpdate = true;
  particles.position.set(playerPosition.x, 0, playerPosition.z);
}
