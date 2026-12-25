import type { AnimalDefinition } from "@/core/types/animal";
import { horizontalDistance } from "@/core/math/horizontal-distance";
import { canDetect } from "@/core/perception/can-detect";
import type { ConcealmentZone } from "@/core/perception/is-hidden";

export interface KnownTargetPosition {
  readonly x: number;
  readonly z: number;
  readonly age: number;
}

export interface BehaviorAnimal {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly stamina: number;
  readonly knownTarget: KnownTargetPosition | null;
}

export interface BehaviorOpponent {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly speed: number;
  readonly canFly: boolean;
  readonly dashRemainingSeconds: number;
}

export interface BehaviorInput {
  readonly animal: BehaviorAnimal;
  readonly opponent: BehaviorOpponent;
  readonly definition: Pick<
    AnimalDefinition,
    "role" | "canFly" | "visionRange"
  >;
  readonly refuge: Readonly<{ x: number; z: number }>;
  readonly windAngle: number;
  readonly concealmentZones: readonly ConcealmentZone[];
  readonly deltaSeconds: number;
}

export interface BehaviorMovement {
  readonly moveX: number;
  readonly moveZ: number;
  readonly runRequested: boolean;
}

export type ActionOpportunity =
  | {
      readonly kind: "predator-attack";
      readonly probabilityThreshold: number;
      readonly directionX: number;
      readonly directionY: number;
      readonly directionZ: number;
    }
  | {
      readonly kind: "prey-dodge";
      readonly probabilityThreshold: number;
    };

export interface AnimalBehaviorDecision {
  readonly knownTarget: KnownTargetPosition | null;
  readonly movement: BehaviorMovement;
  readonly actionOpportunity: ActionOpportunity | null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Reproduces think()'s movement decisions without mutating state, consuming
 * randomness, executing actions, or advancing the animal.
 *
 * The returned probabilityThreshold is the exact right-hand side of the
 * prototype's R() comparison. The caller should draw randomness only when an
 * opportunity is returned, preserving the prototype's conditional RNG use.
 */
export function decideAnimalBehavior(
  input: BehaviorInput,
): AnimalBehaviorDecision {
  const { animal, opponent, definition, deltaSeconds } = input;
  const detected = canDetect(
    {
      x: animal.x,
      z: animal.z,
      visionRange: definition.visionRange,
    },
    {
      x: opponent.x,
      z: opponent.z,
      speed: opponent.speed,
      canFly: opponent.canFly,
    },
    input.windAngle,
    input.concealmentZones,
  );

  const refreshedTarget = detected
    ? { x: opponent.x, z: opponent.z, age: 0 }
    : animal.knownTarget;

  // The prototype increments the age immediately after refreshing memory.
  const knownTarget =
    refreshedTarget === null
      ? null
      : {
          ...refreshedTarget,
          age: refreshedTarget.age + deltaSeconds,
        };

  // think() captures k before potentially clearing a.known. Keep this snapshot
  // for the current frame to preserve its movement and action checks.
  const targetForDecision = knownTarget;
  let nextKnownTarget = knownTarget;
  let movement: BehaviorMovement;
  let actionOpportunity: ActionOpportunity | null = null;
  const distanceToOpponent = horizontalDistance(animal, opponent);

  if (definition.role === "predator") {
    const goal = targetForDecision ?? {
      x: input.refuge.x,
      z: input.refuge.z - 25,
      age: 0,
    };

    movement = {
      moveX: goal.x - animal.x,
      moveZ: goal.z - animal.z,
      runRequested:
        targetForDecision !== null &&
        distanceToOpponent < (definition.canFly ? 60 : 28) &&
        animal.stamina > 15,
    };

    if (
      targetForDecision !== null &&
      horizontalDistance(animal, targetForDecision) < 2 &&
      targetForDecision.age > 1
    ) {
      nextKnownTarget = null;
    }

    if (
      targetForDecision !== null &&
      targetForDecision.age < 0.1 &&
      animal.stamina > 35 &&
      distanceToOpponent < (definition.canFly ? 20 : 9)
    ) {
      const directionX = opponent.x - animal.x;
      // Avoid propagating JavaScript's negative zero for an animal on the
      // ground; direction components are consumed as ordinary vector values.
      const directionY = animal.y === 0 ? 0 : -animal.y;
      const directionZ = opponent.z - animal.z;
      const length = Math.hypot(directionX, directionY, directionZ);

      // The legacy code divides by length without guarding a coincident,
      // ground-level target. Avoid emitting NaN action directions.
      if (length > 0) {
        actionOpportunity = {
          kind: "predator-attack",
          probabilityThreshold: deltaSeconds * 2,
          directionX: directionX / length,
          directionY: directionY / length,
          directionZ: directionZ / length,
        };
      }
    }
  } else {
    const refugeX = input.refuge.x - animal.x;
    const refugeZ = input.refuge.z - animal.z;
    const refugeLength = Math.hypot(refugeX, refugeZ) || 1;
    let moveX = refugeX / refugeLength;
    let moveZ = refugeZ / refugeLength;
    let runRequested = false;

    if (targetForDecision !== null && targetForDecision.age < 2) {
      const distanceToKnownTarget =
        horizontalDistance(animal, targetForDecision) || 1;
      const fleeStrength = clamp(
        (45 - distanceToKnownTarget) / 15,
        0,
        2.5,
      );

      moveX +=
        ((animal.x - targetForDecision.x) / distanceToKnownTarget) *
        fleeStrength;
      moveZ +=
        ((animal.z - targetForDecision.z) / distanceToKnownTarget) *
        fleeStrength;
      runRequested =
        distanceToKnownTarget < 30 && animal.stamina > 8;
    }

    movement = { moveX, moveZ, runRequested };

    if (opponent.dashRemainingSeconds > 0 && distanceToOpponent < 10) {
      actionOpportunity = {
        kind: "prey-dodge",
        probabilityThreshold: deltaSeconds * 5,
      };
    }
  }

  return {
    knownTarget: nextKnownTarget,
    movement,
    actionOpportunity,
  };
}
