export interface MovementInput {
  readonly x: number;
  readonly z: number;
  readonly angle: number;
  readonly stamina: number;
  readonly normalSpeed: number;
  readonly sprintSpeed: number;
  readonly moveX: number;
  readonly moveZ: number;
  readonly runRequested: boolean;
  readonly isFrozen: boolean;
  readonly deltaSeconds: number;
}

export interface MovementResult {
  readonly x: number;
  readonly z: number;
  readonly angle: number;
  readonly speed: number;
  readonly isRunning: boolean;
  readonly hasMovementInput: boolean;
}

/**
 * Calculates the prototype's non-dash horizontal locomotion.
 *
 * deltaSeconds must be positive. The caller is responsible for updating
 * cooldowns and dash state before calling this function.
 */
export function calculateMovement(input: MovementInput): MovementResult {
  const {
    x: initialX,
    z: initialZ,
    angle: initialAngle,
    stamina,
    normalSpeed,
    sprintSpeed,
    moveX,
    moveZ,
    runRequested,
    isFrozen,
    deltaSeconds,
  } = input;

  const inputLength = Math.hypot(moveX, moveZ);
  const hasMovementInput = inputLength > 0;
  const isRunning = runRequested && hasMovementInput && stamina > 1;

  let x = initialX;
  let z = initialZ;
  let angle = initialAngle;

  if (hasMovementInput && !isFrozen) {
    const speed = isRunning
      ? sprintSpeed
      : normalSpeed * (stamina < 5 ? 0.6 : 1);

    x += (moveX / inputLength) * speed * deltaSeconds;
    z += (moveZ / inputLength) * speed * deltaSeconds;
    angle = Math.atan2(moveX, moveZ);
  }

  x = Math.min(95, Math.max(-95, x));
  z = Math.min(95, Math.max(-95, z));

  const speed = Math.hypot(x - initialX, z - initialZ) / deltaSeconds;

  return {
    x,
    z,
    angle,
    speed,
    isRunning,
    hasMovementInput,
  };
}
