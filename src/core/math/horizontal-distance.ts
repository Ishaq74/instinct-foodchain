export interface HorizontalPosition {
  readonly x: number;
  readonly z: number;
}

/**
 * Returns the distance on the XZ plane.
 * Vertical position is intentionally excluded, matching the prototype rule.
 */
export function horizontalDistance(
  first: HorizontalPosition,
  second: HorizontalPosition,
): number {
  return Math.hypot(first.x - second.x, first.z - second.z);
}
