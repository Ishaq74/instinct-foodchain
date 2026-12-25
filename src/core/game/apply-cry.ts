import type { AnimalDefinition } from "@/core/types/animal";
import { horizontalDistance } from "@/core/math/horizontal-distance";
import type { KnownTargetPosition } from "@/core/ai/decide-animal-behavior";

export interface CryAnimal {
  readonly x: number;
  readonly z: number;
  readonly cryCooldownSeconds: number;
}

export interface CryOpponent {
  readonly x: number;
  readonly z: number;
  readonly frozenRemainingSeconds: number;
  readonly knownTarget: KnownTargetPosition | null;
}

export interface CryInput<
  TAnimal extends CryAnimal,
  TOpponent extends CryOpponent,
> {
  readonly animal: TAnimal;
  readonly opponent: TOpponent;
  readonly definition: Pick<AnimalDefinition, "id">;
  readonly flairSeconds: number;
}

export interface CryResult<
  TAnimal extends CryAnimal,
  TOpponent extends CryOpponent,
> {
  readonly animal: Omit<TAnimal, "cryCooldownSeconds"> & {
    readonly cryCooldownSeconds: number;
  };
  readonly opponent: Omit<
    TOpponent,
    "frozenRemainingSeconds" | "knownTarget"
  > & {
    readonly frozenRemainingSeconds: number;
    readonly knownTarget: KnownTargetPosition | null;
  };
  readonly flairSeconds: number;
  readonly emitted: boolean;
}

/**
 * Applies the gameplay effects of cry() without producing presentation effects.
 *
 * The caller remains responsible for sound and the optional AI message. The
 * regular movement frame continues to decrement the newly assigned cooldown
 * and freeze duration, preserving the prototype's call order.
 */
export function applyCry<
  TAnimal extends CryAnimal,
  TOpponent extends CryOpponent,
>(
  input: CryInput<TAnimal, TOpponent>,
): CryResult<TAnimal, TOpponent> {
  const { animal, opponent, definition, flairSeconds } = input;

  if (animal.cryCooldownSeconds) {
    return {
      animal,
      opponent,
      flairSeconds,
      emitted: false,
    };
  }

  const nextOpponent = {
    ...opponent,
    knownTarget: {
      x: animal.x,
      z: animal.z,
      age: 0,
    },
    frozenRemainingSeconds:
      definition.id === "lioness" &&
      horizontalDistance(animal, opponent) < 14
        ? 0.8
        : opponent.frozenRemainingSeconds,
  };

  return {
    animal: {
      ...animal,
      cryCooldownSeconds: 8,
    },
    opponent: nextOpponent,
    flairSeconds: Math.max(flairSeconds, 2),
    emitted: true,
  };
}
