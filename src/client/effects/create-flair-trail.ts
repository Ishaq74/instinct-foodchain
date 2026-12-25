import * as THREE from "three";
import type { AnimalRole } from "@/core/types/animal";

const FLAIR_PARTICLE_COUNT = 14;
const FLAIR_COLOR_BY_ROLE: Readonly<Record<AnimalRole, number>> = {
  predator: 0x66ffee,
  prey: 0xff5533,
};

export type FlairTrail = THREE.Points<
  THREE.BufferGeometry,
  THREE.PointsMaterial
>;

/**
 * Creates the moving scent particles used by the historical flair effect.
 * The trail is presentation-only; its visibility is driven by Core flair time.
 */
export function createFlairTrail(role: AnimalRole): FlairTrail {
  const positions = new Float32Array(FLAIR_PARTICLE_COUNT * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3),
  );

  const material = new THREE.PointsMaterial({
    color: FLAIR_COLOR_BY_ROLE[role],
    size: 0.12,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });

  const trail = new THREE.Points(geometry, material);
  trail.name = "match-flair-trail";
  trail.frustumCulled = false;
  trail.visible = false;
  return trail;
}

/**
 * Moves the scent particles between the AI animal and the player, matching
 * the prototype's drifting, looping trail while Core controls its lifetime.
 */
export function updateFlairTrail(
  trail: FlairTrail,
  timestampMilliseconds: number,
  player: Readonly<{ x: number; z: number }>,
  ai: Readonly<{ x: number; z: number }>,
  isActive: boolean,
): void {
  trail.visible = isActive;
  if (!isActive) return;

  const positions = trail.geometry.getAttribute("position");
  for (let index = 0; index < FLAIR_PARTICLE_COUNT; index += 1) {
    const progress = (index / FLAIR_PARTICLE_COUNT + timestampMilliseconds / 6000) % 1;
    positions.setXYZ(
      index,
      ai.x + (player.x - ai.x) * progress * 0.7 + Math.sin(index * 9) * progress,
      0.5 + Math.sin(progress * 12 + index) * 0.3,
      ai.z + (player.z - ai.z) * progress * 0.7 + Math.cos(index * 7) * progress,
    );
  }
  positions.needsUpdate = true;
}

/** Releases the trail's exclusively owned GPU resources. */
export function disposeFlairTrail(trail: FlairTrail): void {
  trail.geometry.dispose();
  trail.material.dispose();
}
