import { horizontalDistance } from "@/core/math/horizontal-distance";
import {
  isHidden,
  type ConcealmentTarget,
  type ConcealmentZone,
} from "@/core/perception/is-hidden";

export interface PerceptionObserver {
  readonly x: number;
  readonly z: number;
  readonly visionRange: number;
}

/**
 * Reproduces the prototype's three detection channels:
 * vision, fast target movement, and favorable wind direction.
 */
export function canDetect(
  observer: PerceptionObserver,
  target: ConcealmentTarget,
  windAngle: number,
  zones: readonly ConcealmentZone[],
): boolean {
  const distance = horizontalDistance(observer, target);
  const visibleRange = observer.visionRange * (isHidden(target, zones) ? 0.25 : 1);

  return (
    distance < visibleRange ||
    (target.speed > 7 && distance < 30) ||
    (distance < 45 &&
      ((observer.x - target.x) * Math.cos(windAngle) +
        (observer.z - target.z) * Math.sin(windAngle)) /
        distance >
        0.8)
  );
}
