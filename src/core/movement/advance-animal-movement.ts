import type { AnimalDefinition } from "@/core/types/animal";
import { advanceDash } from "@/core/movement/advance-dash";
import { applyDashEndPenalty } from "@/core/movement/apply-dash-end-penalty";
import { calculateFlightAltitude } from "@/core/movement/calculate-flight-altitude";
import {
  calculateMovement,
  calculateMovementIntent,
} from "@/core/movement/calculate-movement";
import { calculateStamina } from "@/core/movement/calculate-stamina";

export interface AnimalMovementState {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly angle: number;
  readonly speed: number;
  readonly stamina: number;
  readonly actionCooldownSeconds: number;
  readonly cryCooldownSeconds: number;
  readonly frozenRemainingSeconds: number;
  readonly dashRemainingSeconds: number;
  readonly velocityX: number;
  readonly velocityY: number;
  readonly velocityZ: number;
}

export interface AnimalMovementCommand {
  readonly moveX: number;
  readonly moveZ: number;
  readonly runRequested: boolean;
}

export interface AnimalMovementInput<T extends AnimalMovementState> {
  readonly animal: T;
  readonly definition: Pick<
    AnimalDefinition,
    "normalSpeed" | "sprintSpeed" | "staminaDrain" | "role" | "canFly"
  >;
  readonly command: AnimalMovementCommand;
  readonly hunger: number;
  readonly deltaSeconds: number;
}

export interface AnimalMovementResult<T extends AnimalMovementState> {
  readonly animal: Omit<T, keyof AnimalMovementState> & AnimalMovementState;
  readonly hunger: number;
  readonly predatorDashPenaltyApplied: boolean;
}

/**
 * Advances one animal by one movement frame, preserving the prototype's
 * ordering for timers, dash progression, dash penalties, and stamina.
 *
 * Action creation remains a separate command handled before this function.
 * Presentation effects (including the missed-attack message) remain Client
 * responsibilities.
 */
export function advanceAnimalMovement<T extends AnimalMovementState>(
  input: AnimalMovementInput<T>,
): AnimalMovementResult<T> {
  const { animal, definition, command, deltaSeconds } = input;
  const actionCooldownSeconds = Math.max(
    0,
    animal.actionCooldownSeconds - deltaSeconds,
  );
  const cryCooldownSeconds = Math.max(
    0,
    animal.cryCooldownSeconds - deltaSeconds,
  );
  const frozenRemainingSeconds = Math.max(
    0,
    animal.frozenRemainingSeconds - deltaSeconds,
  );
  const intent = calculateMovementIntent({
    stamina: animal.stamina,
    moveX: command.moveX,
    moveZ: command.moveZ,
    runRequested: command.runRequested,
  });

  let x = animal.x;
  let y = animal.y;
  let z = animal.z;
  let angle = animal.angle;
  let dashRemainingSeconds = animal.dashRemainingSeconds;
  let hunger = input.hunger;
  let stamina = animal.stamina;
  let predatorDashPenaltyApplied = false;

  if (animal.dashRemainingSeconds > 0) {
    const dash = advanceDash({
      x: animal.x,
      y: animal.y,
      z: animal.z,
      velocityX: animal.velocityX,
      velocityY: animal.velocityY,
      velocityZ: animal.velocityZ,
      remainingSeconds: animal.dashRemainingSeconds,
      deltaSeconds,
      isFlying: definition.canFly,
      isPredator: definition.role === "predator",
    });

    x = dash.x;
    y = dash.y;
    z = dash.z;
    dashRemainingSeconds = dash.remainingSeconds;

    if (dash.shouldApplyPredatorDashPenalty) {
      const penalty = applyDashEndPenalty({
        hunger,
        stamina,
        shouldApplyPredatorDashPenalty: true,
      });
      hunger = penalty.hunger;
      stamina = penalty.stamina;
      predatorDashPenaltyApplied = true;
    }
  } else {
    const movement = calculateMovement({
      x: animal.x,
      z: animal.z,
      angle: animal.angle,
      stamina: animal.stamina,
      normalSpeed: definition.normalSpeed,
      sprintSpeed: definition.sprintSpeed,
      moveX: command.moveX,
      moveZ: command.moveZ,
      runRequested: command.runRequested,
      isFrozen: frozenRemainingSeconds > 0,
      deltaSeconds,
    });

    x = movement.x;
    z = movement.z;
    angle = movement.angle;

    if (definition.canFly) {
      y = calculateFlightAltitude({
        altitude: animal.y,
        deltaSeconds,
      });
    }
  }

  x = Math.min(95, Math.max(-95, x));
  z = Math.min(95, Math.max(-95, z));

  const speed = Math.hypot(x - animal.x, z - animal.z) / deltaSeconds;
  const nextStamina = calculateStamina({
    stamina,
    staminaDrain: definition.staminaDrain,
    isRunning: intent.isRunning,
    hasMovementInput: intent.hasMovementInput,
    deltaSeconds,
  });

  return {
    animal: {
      ...animal,
      x,
      y,
      z,
      angle,
      speed,
      stamina: nextStamina,
      actionCooldownSeconds,
      cryCooldownSeconds,
      frozenRemainingSeconds,
      dashRemainingSeconds,
    },
    hunger,
    predatorDashPenaltyApplied,
  };
}
