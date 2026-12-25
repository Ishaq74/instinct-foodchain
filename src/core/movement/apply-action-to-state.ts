import type { ActionInitializationResult } from "@/core/movement/initialize-action";

/**
 * The action-related portion of an animal's simulation state.
 * Other animal properties are preserved by applyActionToState.
 */
export interface ActionableAnimalState {
  readonly stamina: number;
  readonly actionCooldownSeconds: number;
  readonly dashRemainingSeconds: number;
  readonly velocityX: number;
  readonly velocityY: number;
  readonly velocityZ: number;
}

/**
 * Applies an initialized action to an animal state without mutating it.
 *
 * The caller remains responsible for choosing the prey dodge side before
 * initialization and for handling audio or other presentation effects.
 */
export function applyActionToState<T extends ActionableAnimalState>(
  animal: T,
  action: ActionInitializationResult,
): Omit<T, keyof ActionableAnimalState> & ActionableAnimalState {
  return {
    ...animal,
    stamina: action.staminaAfter,
    actionCooldownSeconds: action.cooldownAfter,
    dashRemainingSeconds: action.dashDuration,
    velocityX: action.velocityX,
    ...(action.kind === "flying-predator-dash"
      ? { velocityY: action.velocityY }
      : {}),
    velocityZ: action.velocityZ,
  };
}
