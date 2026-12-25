import { horizontalDistance } from "@/core/math/horizontal-distance";

export interface ConcealmentTarget {
  readonly x: number;
  readonly z: number;
  readonly speed: number;
  readonly canFly: boolean;
}

export interface ConcealmentZone {
  readonly x: number;
  readonly z: number;
  readonly radius: number;
}

/**
 * Matches the prototype camouflage rule:
 * grounded, moving below 7 units/second, and strictly inside a grass zone.
 */
export function isHidden(
  target: ConcealmentTarget,
  zones: readonly ConcealmentZone[],
): boolean {
  if (target.canFly || target.speed >= 7) {
    return false;
  }

  return zones.some(
    (zone) => horizontalDistance(target, zone) < zone.radius,
  );
}
