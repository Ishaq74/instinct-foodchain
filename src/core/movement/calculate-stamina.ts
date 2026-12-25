export interface StaminaInput {
  readonly stamina: number;
  readonly staminaDrain: number;
  readonly isRunning: boolean;
  readonly hasMovementInput: boolean;
  readonly deltaSeconds: number;
}

/**
 * Calculates the prototype's continuous stamina update.
 *
 * deltaSeconds must be positive. Costs caused by a failed dash are separate
 * effects and must be applied by the caller.
 */
export function calculateStamina(input: StaminaInput): number {
  const {
    stamina,
    staminaDrain,
    isRunning,
    hasMovementInput,
    deltaSeconds,
  } = input;

  const staminaChange = isRunning
    ? -staminaDrain
    : hasMovementInput
      ? 6
      : 14;

  return Math.min(100, Math.max(0, stamina + staminaChange * deltaSeconds));
}
