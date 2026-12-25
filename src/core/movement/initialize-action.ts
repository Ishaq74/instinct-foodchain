export type DodgeSide = -1 | 1;

interface ActionResultBase {
  readonly staminaAfter: number;
  readonly cooldownAfter: number;
  readonly dashDuration: number;
  readonly velocityX: number;
  readonly velocityZ: number;
}

export interface FlyingPredatorDash extends ActionResultBase {
  readonly kind: "flying-predator-dash";
  readonly velocityY: number;
}

export interface GroundPredatorDash extends ActionResultBase {
  readonly kind: "ground-predator-dash";
}

export interface PreyDodge extends ActionResultBase {
  readonly kind: "prey-dodge";
}

export type ActionInitializationResult =
  | FlyingPredatorDash
  | GroundPredatorDash
  | PreyDodge;

export interface ActionInitializationInput {
  readonly stamina: number;
  readonly cooldown: number;
  readonly isPredator: boolean;
  readonly isFlying: boolean;
  readonly directionX: number;
  readonly directionY: number;
  readonly directionZ: number;
  readonly heading: number;
  readonly dodgeSide: DodgeSide;
}

const ACTION_STAMINA_COST = 15;
const ACTION_COOLDOWN_SECONDS = 1.5;
const FLYING_PREDATOR_DASH_SECONDS = 1.1;
const GROUND_PREDATOR_DASH_SECONDS = 0.45;
const PREY_DODGE_SECONDS = 0.25;
const FLYING_PREDATOR_SPEED = 30;
const GROUND_PREDATOR_SPEED = 21;
const PREY_DODGE_SPEED = 15;

/**
 * Calculates the historical action initialization without mutating animal
 * state. Random dodge-side selection and presentation effects stay with the
 * caller.
 */
export function initializeAction(
  input: ActionInitializationInput,
): ActionInitializationResult | null {
  const { stamina, cooldown, isPredator, isFlying } = input;

  if (cooldown || stamina < ACTION_STAMINA_COST) {
    return null;
  }

  const shared = {
    staminaAfter: stamina - ACTION_STAMINA_COST,
    cooldownAfter: ACTION_COOLDOWN_SECONDS,
  };

  if (isPredator && isFlying) {
    return {
      ...shared,
      kind: "flying-predator-dash",
      dashDuration: FLYING_PREDATOR_DASH_SECONDS,
      velocityX: input.directionX * FLYING_PREDATOR_SPEED,
      velocityY:
        Math.min(input.directionY, -0.25) * FLYING_PREDATOR_SPEED,
      velocityZ: input.directionZ * FLYING_PREDATOR_SPEED,
    };
  }

  if (isPredator) {
    const horizontalLength =
      Math.hypot(input.directionX, input.directionZ) || 1;

    return {
      ...shared,
      kind: "ground-predator-dash",
      dashDuration: GROUND_PREDATOR_DASH_SECONDS,
      velocityX:
        (input.directionX / horizontalLength) * GROUND_PREDATOR_SPEED,
      velocityZ:
        (input.directionZ / horizontalLength) * GROUND_PREDATOR_SPEED,
    };
  }

  const sine = Math.sin(input.heading);
  const cosine = Math.cos(input.heading);

  return {
    ...shared,
    kind: "prey-dodge",
    dashDuration: PREY_DODGE_SECONDS,
    velocityX:
      (sine * 0.5 - cosine * input.dodgeSide) * PREY_DODGE_SPEED,
    velocityZ:
      (cosine * 0.5 + sine * input.dodgeSide) * PREY_DODGE_SPEED,
  };
}
