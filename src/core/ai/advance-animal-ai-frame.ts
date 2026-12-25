import type { AnimalDefinition } from "@/core/types/animal";
import { decideAnimalBehavior } from "@/core/ai/decide-animal-behavior";
import type {
  BehaviorOpponent,
  KnownTargetPosition,
} from "@/core/ai/decide-animal-behavior";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import { advanceAnimalFrame } from "@/core/movement/advance-animal-frame";
import type { AnimalActionRequest } from "@/core/movement/advance-animal-frame";
import type { AnimalMovementState } from "@/core/movement/advance-animal-movement";
import type { ActionInitializationResult } from "@/core/movement/initialize-action";

export interface AiControlledAnimal extends AnimalMovementState {
  readonly knownTarget: KnownTargetPosition | null;
}

export interface AnimalAiFrameInput<T extends AiControlledAnimal> {
  readonly animal: T;
  readonly opponent: BehaviorOpponent;
  readonly definition: Pick<
    AnimalDefinition,
    | "role"
    | "canFly"
    | "visionRange"
    | "normalSpeed"
    | "sprintSpeed"
    | "staminaDrain"
  >;
  readonly refuge: Readonly<{ x: number; z: number }>;
  readonly windAngle: number;
  readonly concealmentZones: readonly ConcealmentZone[];
  readonly hunger: number;
  readonly deltaSeconds: number;
  readonly random: () => number;
}

export interface AnimalAiFrameResult<T extends AiControlledAnimal> {
  readonly animal: T;
  readonly hunger: number;
  readonly action: ActionInitializationResult | null;
  readonly predatorDashPenaltyApplied: boolean;
}

/**
 * Decides and advances one AI-controlled animal for a single frame.
 *
 * Randomness is injected so the Core remains deterministic under test. The
 * call order mirrors think() -> act() -> move(): one probability roll for an
 * available action opportunity, then (for an accepted prey dodge only) one
 * roll to choose its side.
 */
export function advanceAnimalAiFrame<T extends AiControlledAnimal>(
  input: AnimalAiFrameInput<T>,
): AnimalAiFrameResult<T> {
  const {
    animal,
    opponent,
    definition,
    refuge,
    windAngle,
    concealmentZones,
    hunger,
    deltaSeconds,
    random,
  } = input;

  const decision = decideAnimalBehavior({
    animal,
    opponent,
    definition,
    refuge,
    windAngle,
    concealmentZones,
    deltaSeconds,
  });

  let action: AnimalActionRequest | undefined;
  const opportunity = decision.actionOpportunity;

  if (opportunity !== null && random() < opportunity.probabilityThreshold) {
    if (opportunity.kind === "predator-attack") {
      action = {
        kind: "predator-attack",
        directionX: opportunity.directionX,
        directionY: opportunity.directionY,
        directionZ: opportunity.directionZ,
      };
    } else if (!animal.actionCooldownSeconds && animal.stamina >= 15) {
      // act() checks cooldown and stamina before consuming the dodge-side RNG.
      action = {
        kind: "prey-dodge",
        dodgeSide: random() < 0.5 ? 1 : -1,
      };
    }
  }

  const animalForFrame: Omit<T, "knownTarget"> & {
    readonly knownTarget: KnownTargetPosition | null;
  } = {
    ...animal,
    knownTarget: decision.knownTarget,
  };

  const frame = advanceAnimalFrame({
    animal: animalForFrame,
    definition,
    movement: decision.movement,
    action,
    hunger,
    deltaSeconds,
  });

  return {
    // advanceAnimalFrame preserves caller-owned fields at runtime; spreading
    // over the original generic value keeps those fields visible to TypeScript.
    animal: { ...animal, ...frame.animal },
    hunger: frame.hunger,
    action: frame.action,
    predatorDashPenaltyApplied: frame.predatorDashPenaltyApplied,
  };
}
