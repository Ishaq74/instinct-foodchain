import * as THREE from "three";
import { savannaPresentation, type SavannaPresentation } from "@/client/biomes/savanna-presentation";

export type RandomSource = () => number;

/**
 * Creates the savanna's lightweight ambient motes.
 * Particle coordinates are local to the player and do not affect gameplay.
 */
export function createSavannaAtmosphere(
  presentation: SavannaPresentation = savannaPresentation,
  random: RandomSource = Math.random,
): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const atmosphere = presentation.atmosphere;
  const positions = new Float32Array(atmosphere.moteCount * 3);

  for (let index = 0; index < atmosphere.moteCount; index += 1) {
    const offset = index * 3;
    positions[offset] = (random() * 2 - 1) * atmosphere.moteHorizontalRange;
    positions[offset + 1] = random() * atmosphere.moteHeight;
    positions[offset + 2] = (random() * 2 - 1) * atmosphere.moteHorizontalRange;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: atmosphere.moteColor,
    size: atmosphere.moteSize,
    transparent: true,
    opacity: atmosphere.moteOpacity,
    depthWrite: false,
  });

  const motes = new THREE.Points(geometry, material);
  motes.name = "savanna-atmosphere-motes";
  motes.frustumCulled = false;
  return motes;
}

/**
 * Advances presentation-only motes using render time, independently of Core ticks.
 * The horizontal and vertical wrapping reproduce the historical prototype.
 */
export function updateSavannaAtmosphere(
  motes: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>,
  elapsedSeconds: number,
  timestampMilliseconds: number,
  playerPosition: Readonly<{ x: number; z: number }>,
  presentation: SavannaPresentation = savannaPresentation,
): void {
  const atmosphere = presentation.atmosphere;
  const positions = motes.geometry.getAttribute("position");

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index) + atmosphere.moteDriftSpeed * elapsedSeconds;
    let y =
      positions.getY(index) -
      (atmosphere.moteFallSpeed -
        Math.sin(timestampMilliseconds / 900 + index) * 0.15) *
        elapsedSeconds;

    positions.setX(
      index,
      x > atmosphere.moteHorizontalRange
        ? x - atmosphere.moteHorizontalRange * 2
        : x,
    );
    if (y < 0) y = atmosphere.moteHeight;
    if (y > atmosphere.moteHeight) y = 0;
    positions.setY(index, y);
  }

  positions.needsUpdate = true;
  motes.position.set(playerPosition.x, 0, playerPosition.z);
}
