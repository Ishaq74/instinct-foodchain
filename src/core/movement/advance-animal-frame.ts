import type { AnimalDefinition } from "@/core/types/animal";
import { advanceAnimalMovement } from "@/core/movement/advance-animal-movement";
import type {
  AnimalMovementCommand,
  AnimalMovementResult,
  AnimalMovementState,
} from "@/core/movement/advance-animal-movement";
import { applyActionToState } from "@/core/movement/apply-action-to-state";
import { initializeAction } from "@/core/movement/initialize-action";
import type { ActionInitializationResult } from "@/core/movement/initialize-action";

export type AnimalActionRequest =
  | {
      readonly kind: "predator-attack";
      readonly directionX: number;
      readonly directionY: number;
      readonly directionZ: number;
    }
  | {
      readonly kind: "prey-dodge";
      readonly dodgeSide: -1 | 1;
    };

export interface AnimalFrameInput<T extends AnimalMovementState> {
  readonly animal: T;
  readonly definition: Pick<
    AnimalDefinition,
    "normalSpeed" | "sprintSpeed" | "staminaDrain" | "role" | "canFly"
  >;
  readonly movement: AnimalMovementCommand;
  readonly action?: AnimalActionRequest;
  readonly hunger: number;
  readonly deltaSeconds: number;
}

export interface AnimalFrameResult<T extends AnimalMovementState>
  extends AnimalMovementResult<T> {
  readonly action: ActionInitializationResult | null;
}

/**
 * Resolves an optional action before advancing the animal's movement frame.
 *
 * This preserves the prototype's act() -> move() order: action costs and
 * cooldown are applied first, then movement advances the new dash and
 * decrements the newly assigned cooldown during the same frame.
 */
export function advanceAnimalFrame<T extends AnimalMovementState>(
  input: AnimalFrameInput<T>,
): AnimalFrameResult<T> {
  const { animal, definition, action: actionRequest } = input;
  let action: ActionInitializationResult | null = null;
  // Run action application against the simulation contract, not T: the
  // action changes numeric fields that a caller's narrower subtype may refine.
  let animalAfterAction: AnimalMovementState = animal;

  if (actionRequest?.kind === "predator-attack") {
    if (definition.role !== "predator") {
      throw new Error("A predator attack requires a predator definition.");
    }

    action = initializeAction({
      stamina: animal.stamina,
      cooldown: animal.actionCooldownSeconds,
      isPredator: true,
      isFlying: definition.canFly,
      directionX: actionRequest.directionX,
      directionY: actionRequest.directionY,
      directionZ: actionRequest.directionZ,
    });
  } else if (actionRequest?.kind === "prey-dodge") {
    if (definition.role !== "prey") {
      throw new Error("A prey dodge requires a prey definition.");
    }

    action = initializeAction({
      stamina: animal.stamina,
      cooldown: animal.actionCooldownSeconds,
      isPredator: false,
      heading: animal.angle,
      dodgeSide: actionRequest.dodgeSide,
    });
  }

  if (action !== null) {
    animalAfterAction = applyActionToState<AnimalMovementState>(animal, action);
  }

  const movement = advanceAnimalMovement({
    animal: animalAfterAction,
    definition,
    command: input.movement,
    hunger: input.hunger,
    deltaSeconds: input.deltaSeconds,
  });

  return {
    ...movement,
    // The movement result contains only simulation fields. Reapply it over
    // the original object so caller-owned fields survive without being
    // constrained by the intermediate action-state type.
    animal: { ...animal, ...movement.animal },
    action,
  };
}
