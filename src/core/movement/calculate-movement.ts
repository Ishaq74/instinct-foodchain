export interface MovementIntentInput {
  readonly stamina: number;
  readonly moveX: number;
  readonly moveZ: number;
  readonly runRequested: boolean;
}

export interface MovementIntent {
  readonly hasMovementInput: boolean;
  readonly isRunning: boolean;
}

/**
 * Resolves the prototype's run decision independently of displacement.
 * This decision also applies while an animal is dashing.
 */
export function calculateMovementIntent(
  input: MovementIntentInput,
): MovementIntent {
  const hasMovementInput = Math.hypot(input.moveX, input.moveZ) > 0;

  return {
    hasMovementInput,
    isRunning:
      input.runRequested && hasMovementInput && input.stamina > 1,
  };
}

export interface MovementInput extends MovementIntentInput {
  readonly x: number;
  readonly z: number;
  readonly angle: number;
  readonly normalSpeed: number;
  readonly sprintSpeed: number;
  readonly isFrozen: boolean;
  readonly deltaSeconds: number;
}

export interface MovementResult extends MovementIntent {
  readonly x: number;
  readonly z: number;
  readonly angle: number;
  readonly speed: number;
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
    isFrozen,
    deltaSeconds,
  } = input;

  const { hasMovementInput, isRunning } = calculateMovementIntent(input);
  const inputLength = Math.hypot(moveX, moveZ);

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
