export interface DashInput {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly velocityX: number;
  readonly velocityY: number;
  readonly velocityZ: number;
  readonly remainingSeconds: number;
  readonly deltaSeconds: number;
  readonly isFlying: boolean;
  readonly isPredator: boolean;
}

export interface DashResult {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly remainingSeconds: number;
  readonly hasEnded: boolean;
  readonly shouldApplyPredatorDashPenalty: boolean;
}

/**
 * Advances an active dash by one simulation step.
 *
 * The caller must provide a positive remaining dash duration and a positive
 * deltaSeconds. World-bound clamping and gameplay penalties remain the
 * caller's responsibility.
 */
export function advanceDash(input: DashInput): DashResult {
  const {
    x,
    y,
    z,
    velocityX,
    velocityY,
    velocityZ,
    remainingSeconds,
    deltaSeconds,
    isFlying,
    isPredator,
  } = input;

  const nextX = x + velocityX * deltaSeconds;
  const nextZ = z + velocityZ * deltaSeconds;
  const nextY =
    isFlying && isPredator
      ? Math.max(0.3, y + velocityY * deltaSeconds)
      : y;
  const nextRemainingSeconds = Math.max(
    0,
    remainingSeconds - deltaSeconds,
  );
  const hasEnded =
    nextRemainingSeconds <= 0 || (isFlying && nextY <= 0.3);

  return {
    x: nextX,
    y: nextY,
    z: nextZ,
    remainingSeconds: hasEnded ? 0 : nextRemainingSeconds,
    hasEnded,
    shouldApplyPredatorDashPenalty: hasEnded && isPredator,
  };
}
